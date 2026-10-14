'use server';

import { mutate, query } from '@/lib/vendure/api';
import {
    SetOrderShippingAddressMutation,
    SetOrderBillingAddressMutation,
    SetOrderShippingMethodMutation,
    AddPaymentToOrderMutation,
    CreateCustomerAddressMutation,
    TransitionOrderToStateMutation,
    CreateStripePaymentIntentMutation,
} from '@/lib/vendure/mutations';
import { GetActiveOrderForCheckoutQuery } from '@/lib/vendure/queries';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from "next/navigation";

interface AddressInput {
    fullName: string;
    streetLine1: string;
    streetLine2?: string;
    city: string;
    province: string;
    postalCode: string;
    countryCode: string;
    phoneNumber: string;
    company?: string;
}

/**
 * The order only enters ArrangingPayment when the payment step opens, and Vendure
 * refuses address/shipping changes outside AddingItems. A customer who opened the
 * payment step and then went back to edit (or reloaded mid-checkout) must be able
 * to change their order, so step it back first. The backend's
 * ReleaseReservationOrderProcess returns the reserved stock on this transition.
 */
async function returnToAddingItems() {
    const { data } = await query(GetActiveOrderForCheckoutQuery, {}, { useAuthToken: true });
    if (data.activeOrder?.state === 'ArrangingPayment') {
        await mutate(TransitionOrderToStateMutation, { state: 'AddingItems' }, { useAuthToken: true });
    }
}

export async function setShippingAddress(
    shippingAddress: AddressInput,
    useSameForBilling: boolean
) {
    await returnToAddingItems();

    const shippingResult = await mutate(
        SetOrderShippingAddressMutation,
        { input: shippingAddress },
        { useAuthToken: true }
    );

    if (shippingResult.data.setOrderShippingAddress.__typename !== 'Order') {
        throw new Error('Failed to set shipping address');
    }

    if (useSameForBilling) {
        await mutate(
            SetOrderBillingAddressMutation,
            { input: shippingAddress },
            { useAuthToken: true }
        );
    }

    revalidatePath('/checkout');
}

export async function setShippingMethod(shippingMethodId: string) {
    try {
        await returnToAddingItems();

        const result = await mutate(
            SetOrderShippingMethodMutation,
            { shippingMethodId: [shippingMethodId] },
            { useAuthToken: true }
        );

        if (result.data.setOrderShippingMethod.__typename !== 'Order') {
            const errorResult = result.data.setOrderShippingMethod;
            const errorMessage = errorResult.message || 'Failed to set shipping method';
            console.error('Failed to set shipping method:', errorMessage);
            console.error('Shipping method ID:', shippingMethodId);
            console.error('Full error:', JSON.stringify(errorResult, null, 2));
            throw new Error(`Failed to set shipping method: ${errorMessage}`);
        }

        revalidatePath('/checkout');
    } catch (error) {
        console.error('setShippingMethod error:', error);
        throw error;
    }
}

export async function createCustomerAddress(address: AddressInput) {
    const result = await mutate(
        CreateCustomerAddressMutation,
        { input: address },
        { useAuthToken: true }
    );

    if (!result.data.createCustomerAddress) {
        throw new Error('Failed to create customer address');
    }

    revalidatePath('/checkout');
    return result.data.createCustomerAddress;
}

export type PrepareForPaymentResult =
    | { ok: true }
    | { ok: false; orderChanged: boolean; error: string };

/**
 * Vendure reports every refused transition as the same generic
 * `Cannot transition Order from "AddingItems" to "ArrangingPayment"`, so that text
 * is never shown. The backend's own reason (RefreshPricesOrderProcess,
 * StockGuardOrderProcess) is only used to pick which of our messages fits.
 */
function orderChangedMessage(transitionError?: string | null): string {
    const reason = transitionError ?? '';
    if (/price/i.test(reason)) {
        return 'A price in your order has changed since you added it. We have updated your total — please review it before continuing to payment.';
    }
    if (/sold out|remain|stock/i.test(reason)) {
        return 'An item in your order is no longer available in the quantity you selected. Please update your cart before continuing to payment.';
    }
    return 'Your order changed before payment could start. Please review your order and try again.';
}

/**
 * Moves the order into ArrangingPayment, which is when the backend re-prices the
 * lines and reserves stock. Returns a result rather than throwing, because thrown
 * server-action messages are replaced with a generic one in production and the
 * customer needs to know why they were sent back to review.
 */
export async function prepareOrderForPayment(): Promise<PrepareForPaymentResult> {
    const { data } = await query(GetActiveOrderForCheckoutQuery, {}, { useAuthToken: true });
    const order = data.activeOrder;

    if (!order) {
        return { ok: false, orderChanged: false, error: 'No active order found. Please add items to your cart.' };
    }
    if (order.state === 'ArrangingPayment') {
        return { ok: true };
    }

    const result = await mutate(
        TransitionOrderToStateMutation,
        { state: 'ArrangingPayment' },
        { useAuthToken: true }
    );
    const transition = result.data.transitionOrderToState;

    if (transition?.__typename === 'Order') {
        revalidatePath('/checkout');
        return { ok: true };
    }

    if (transition?.__typename === 'OrderStateTransitionError') {
        // Another tab (or a double-click) got there first.
        if (transition.fromState === 'ArrangingPayment') {
            return { ok: true };
        }
        // A refused transition still commits the refreshed prices, so re-render
        // checkout to show the customer the total they will actually pay.
        console.warn('ArrangingPayment refused:', transition.transitionError);
        revalidatePath('/checkout');
        return { ok: false, orderChanged: true, error: orderChangedMessage(transition.transitionError) };
    }

    return { ok: false, orderChanged: false, error: 'Failed to prepare order for payment. Please try again.' };
}

/** Lets the order confirmation page drop the cached cart once the order is paid. */
export async function refreshCartCache() {
    updateTag('cart');
    updateTag('active-order');
}

export async function createStripePaymentIntent(): Promise<{
    success: boolean;
    clientSecret?: string;
    orderChanged?: boolean;
    error?: string;
}> {
    try {
        // Vendure's StripePlugin will create an intent for an order in any state,
        // so never fall through to it when the backend refused ArrangingPayment.
        const prepared = await prepareOrderForPayment();
        if (!prepared.ok) {
            return { success: false, orderChanged: prepared.orderChanged, error: prepared.error };
        }

        const result = await mutate(
            CreateStripePaymentIntentMutation,
            {},
            { useAuthToken: true }
        );

        // The mutation returns a String (client secret) directly
        const clientSecret = result.data.createStripePaymentIntent as string;

        // Validate client secret format (Stripe client secrets start with specific prefixes)
        if (clientSecret && typeof clientSecret === 'string' && clientSecret.length > 0) {
            // Basic validation: Stripe client secrets are typically long strings
            if (clientSecret.length < 20) {
                return {
                    success: false,
                    error: 'Invalid payment intent received. Please try again.',
                };
            }
            
            return {
                success: true,
                clientSecret: clientSecret,
            };
        } else {
            return {
                success: false,
                error: 'Failed to create payment intent. Please try again or contact support.',
            };
        }
    } catch (error) {
        // Handle different error types
        let errorMessage = 'Failed to create payment intent. Please try again.';
        
        if (error instanceof Error) {
            // Network errors
            if (error.message.includes('fetch') || error.message.includes('network') || error.message.includes('timeout')) {
                errorMessage = 'Network error. Please check your connection and try again.';
            }
            // HTTP errors
            else if (error.message.includes('HTTP error')) {
                if (error.message.includes('401') || error.message.includes('403')) {
                    errorMessage = 'Authentication error. Please sign in and try again.';
                } else if (error.message.includes('400')) {
                    errorMessage = 'Invalid request. Please refresh the page and try again.';
                } else if (error.message.includes('500')) {
                    errorMessage = 'Server error. Please try again in a moment.';
                }
            }
            // Other errors - use the original message if it's user-friendly
            else if (error.message && !error.message.includes('at ') && !error.message.includes('Error:')) {
                errorMessage = error.message;
            }
        }
        
        return {
            success: false,
            error: errorMessage,
        };
    }
}

export async function transitionToArrangingPayment() {
    try {
        const result = await mutate(
            TransitionOrderToStateMutation,
            { state: 'ArrangingPayment' },
            { useAuthToken: true }
        );

        // Check if the transition was successful
        if (result.data.transitionOrderToState?.__typename === 'Order') {
            revalidatePath('/checkout');
            return;
        }

        // Handle transition errors
        if (result.data.transitionOrderToState?.__typename === 'OrderStateTransitionError') {
            const errorResult = result.data.transitionOrderToState;

            // Check if the order is already in ArrangingPayment state
            // This can happen if the user navigates back or the order was already transitioned
            const isAlreadyInState =
                (errorResult.fromState === 'ArrangingPayment' && errorResult.toState === 'ArrangingPayment') ||
                (errorResult.fromState === 'ArrangingPayment');

            // Also check the error message for the same-state transition
            const messageIndicatesSameState =
                errorResult.message?.includes('Cannot transition Order from "ArrangingPayment" to "ArrangingPayment"') ||
                errorResult.message?.includes('from "ArrangingPayment" to "ArrangingPayment"') ||
                errorResult.message?.toLowerCase().includes('already in state') ||
                (errorResult.message?.includes('ArrangingPayment') && errorResult.message?.includes('ArrangingPayment'));

            // Check error code - ORDER_STATE_TRANSITION_ERROR with same from/to states
            const isSameStateError =
                errorResult.errorCode === 'ORDER_STATE_TRANSITION_ERROR' &&
                isAlreadyInState;

            if (isAlreadyInState || messageIndicatesSameState || isSameStateError) {
                // Order is already in the correct state, no need to throw an error
                // This is a valid scenario - just continue
                revalidatePath('/checkout');
                return;
            }

            // For any other transition error, throw it
            const errorMessage = `Failed to transition order state: ${errorResult.errorCode} - ${errorResult.message}`;
            console.error('State transition error:', errorMessage);
            throw new Error(errorMessage);
        }

        // If we get here, something unexpected happened
        console.error('Unexpected transition result:', result.data.transitionOrderToState);
        revalidatePath('/checkout');
    } catch (error) {
        // Log and rethrow
        console.error('transitionToArrangingPayment error:', error);
        throw error;
    }
}

export async function placeOrder(paymentMethodCode: string, paymentIntentId?: string) {
    // Validate inputs
    if (!paymentMethodCode || typeof paymentMethodCode !== 'string' || paymentMethodCode.trim().length === 0) {
        throw new Error('Payment method is required');
    }

    try {
        // Check current order state before attempting transition
        let currentState: string | undefined;
        let order: any = null;
        
        try {
            const orderQuery = await query(GetActiveOrderForCheckoutQuery, {}, { useAuthToken: true });
            order = (orderQuery.data as any).activeOrder;
            currentState = order?.state;
            
            // Validate order exists
            if (!order) {
                throw new Error('No active order found. Please add items to your cart.');
            }
        } catch (queryError) {
            if (queryError instanceof Error && queryError.message.includes('No active order')) {
                throw queryError;
            }
            // Continue with transition attempt if query fails
        }

        // Only transition if not already in ArrangingPayment
        if (currentState !== 'ArrangingPayment') {
            try {
                await transitionToArrangingPayment();
            } catch (transitionError) {
                // Handle transition errors gracefully
                if (transitionError instanceof Error) {
                    // Check if it's the same-state transition error (safe to ignore)
                    if (transitionError.message.includes('ArrangingPayment') ||
                        transitionError.message.includes('ORDER_STATE_TRANSITION_ERROR')) {
                        // Order is already in correct state, continue
                        // This is expected in some edge cases
                    } else {
                        // Different error - might be critical
                        throw new Error(`Failed to prepare order for payment: ${transitionError.message}`);
                    }
                } else {
                    throw new Error('Failed to prepare order for payment. Please try again.');
                }
            }
        }

        // Prepare metadata based on payment method
        const metadata: Record<string, unknown> = {};

        // For standard payment, include the required fields
        if (paymentMethodCode === 'standard-payment') {
            metadata.shouldDecline = false;
            metadata.shouldError = false;
            metadata.shouldErrorOnSettle = false;
        }

        // FALLBACK ONLY — the storefront no longer reaches this branch. Payment is now
        // the last checkout step: payment-step.tsx confirms the intent and navigates
        // to /order-confirmation itself, and the webhook settles the order. Kept so
        // an older client bundle still mid-checkout during a deploy lands somewhere
        // sensible. Non-Stripe methods still use the addPaymentToOrder path below.
        //
        // If a Stripe PaymentIntent ID is present it means the charge was already confirmed
        // client-side via Stripe Elements. The gate is the ID format itself — Stripe
        // PaymentIntent IDs always begin with 'pi_'. We intentionally do NOT key off the
        // payment method code here because:
        //   • PaymentMethod.code is set by the admin in the UI and can be anything
        //     ('stripe-card', 'online-payment', etc.), not necessarily the string 'stripe'.
        //   • PaymentMethodHandler.code ('stripe') is a different, internal field that is
        //     not exposed to the storefront via eligiblePaymentMethods.
        // Using the 'pi_' prefix is the only reliable, convention-free signal.
        if (paymentIntentId !== undefined) {
            // Validate format — Stripe PaymentIntent IDs always start with 'pi_'.
            // Do NOT use a length fallback; any 21-char string would pass it.
            if (!paymentIntentId.startsWith('pi_')) {
                throw new Error('Invalid payment confirmation. Please complete the payment again.');
            }
            // Order code must be available for the redirect. If the earlier query failed
            // and order is null we cannot proceed — surface a clear error rather than
            // falling through to addPaymentToOrder, which would throw:
            //   "CreatePayment is not allowed for apiType 'shop'"
            if (!order?.code) {
                throw new Error('Unable to confirm order reference. Please contact support.');
            }
            // The Stripe webhook controller calls addPaymentToOrder via admin context when
            // the payment_intent.succeeded event arrives. Redirect now; webhook settles the order.
            updateTag('cart');
            updateTag('active-order');
            redirect(`/order-confirmation/${order.code}`);
        }

        // Add payment to the order
        // Build the input object - only include metadata if it has values
        const result = await mutate(
            AddPaymentToOrderMutation,
            {
                input: {
                    method: paymentMethodCode,
                    metadata: Object.keys(metadata).length > 0 ? metadata : {},
                },
            },
            { useAuthToken: true }
        );

        // Check the result
        if (result.data.addPaymentToOrder.__typename !== 'Order') {
            const errorResult = result.data.addPaymentToOrder;
            const errorMessage = `Failed to place order: ${errorResult.errorCode} - ${errorResult.message}`;

            console.error('Payment failed:', errorMessage);

            throw new Error(errorMessage);
        }

        const orderCode = (result.data.addPaymentToOrder as any).code;

        if (!orderCode || typeof orderCode !== 'string' || orderCode.trim().length === 0) {
            throw new Error('Order confirmation failed. Please contact support with your payment details.');
        }

        // Update the cart tag to immediately invalidate cached cart data
        updateTag('cart');
        updateTag('active-order');

        // Redirect to order confirmation
        // Note: redirect() throws a special error that Next.js catches - this is expected
        redirect(`/order-confirmation/${orderCode}`);
    } catch (error) {
        // Handle redirects (Next.js redirect() throws an error, but it's expected)
        if (error instanceof Error) {
            const isRedirect =
                error.message.includes('NEXT_REDIRECT') ||
                (error as any).digest?.startsWith('NEXT_REDIRECT');

            if (isRedirect) {
                // This is a redirect, let it propagate (Next.js handles this)
                throw error;
            }

            // For other errors, provide user-friendly messages
            let errorMessage = error.message;
            
            // Enhance error messages for common cases
            if (error.message.includes('No active order')) {
                errorMessage = 'Your cart is empty. Please add items before placing an order.';
            } else if (error.message.includes('transition') || error.message.includes('state')) {
                errorMessage = 'Order processing error. Please refresh the page and try again.';
            } else if (error.message.includes('Payment') || error.message.includes('payment')) {
                errorMessage = error.message; // Keep payment-related errors as-is
            } else if (!error.message || error.message.includes('at ') || error.message.includes('Error:')) {
                errorMessage = 'Failed to place order. Please try again or contact support.';
            }

            throw new Error(errorMessage);
        }
        
        throw new Error('An unexpected error occurred. Please try again.');
    }
}
