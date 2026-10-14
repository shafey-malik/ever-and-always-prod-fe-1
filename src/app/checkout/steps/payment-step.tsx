'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { CreditCard, Loader2 } from 'lucide-react';
import { useCheckout } from '../checkout-provider';
import { StripeProvider } from '@/components/stripe-provider';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createStripePaymentIntent, prepareOrderForPayment, placeOrder } from '../actions';
import { Price } from '@/components/commerce/price';

interface PaymentStepProps {
  /** The backend refused to start payment (stale price, sold-out item). */
  onOrderChanged: (message: string) => void;
}

/**
 * Payment is the last checkout step, so confirming here is what places the
 * order: on success the customer goes straight to the confirmation page and the
 * Stripe webhook settles the order.
 */
function StripePaymentForm({ onPaymentConfirmed }: {
  onPaymentConfirmed: (paymentIntentId: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { order } = useCheckout();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Synchronous double-submit guard — `processing` only takes effect after a
  // re-render, so a fast second click could otherwise confirm twice.
  const submittingRef = useRef(false);

  const confirmationPath = `/order-confirmation/${order.code}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    // Validate Stripe and Elements are loaded
    if (!stripe || !elements) {
      setError('Payment form is not ready. Please wait a moment and try again.');
      return;
    }

    submittingRef.current = true;
    setProcessing(true);
    setError(null);

    const fail = (message: string) => {
      setError(message);
      setProcessing(false);
      submittingRef.current = false;
    };

    try {
      // Validate form before submission
      const { error: submitError } = await elements.submit();
      if (submitError) {
        fail(submitError.message || 'Please check your payment details and try again.');
        return;
      }

      // Confirm payment with Stripe. If the bank needs a full-page redirect
      // (some 3D Secure flows), Stripe brings the customer back to the
      // confirmation page rather than to a freshly mounted checkout.
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}${confirmationPath}`,
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        // Handle different Stripe error types
        let errorMessage = 'Payment failed. Please try again.';

        if (confirmError.type === 'card_error' || confirmError.type === 'validation_error') {
          errorMessage = confirmError.message || 'Please check your card details and try again.';
        } else if (confirmError.type === 'rate_limit_error') {
          errorMessage = 'Too many requests. Please wait a moment and try again.';
        } else if (confirmError.message) {
          errorMessage = confirmError.message;
        }

        fail(errorMessage);
        return;
      }

      // Validate payment intent
      if (!paymentIntent) {
        fail('Payment confirmation incomplete. Please try again.');
        return;
      }

      // Check payment status
      if (paymentIntent.status === 'succeeded' || paymentIntent.status === 'processing') {
        // The charge is in Stripe's hands; the webhook settles the order and the
        // confirmation page polls until it has. The button stays disabled while
        // the navigation unmounts this form.
        onPaymentConfirmed(paymentIntent.id);
        router.push(confirmationPath);
      } else if (paymentIntent.status === 'requires_action') {
        // Payment requires additional action (e.g., 3D Secure)
        fail('Additional authentication required. Please complete the verification.');
      } else {
        // Payment in unexpected state
        fail(`Payment status: ${paymentIntent.status}. Please try again or contact support.`);
      }
    } catch (error) {
      // Handle unexpected errors
      fail(error instanceof Error
        ? error.message
        : 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error && (
        <p role="alert" className="text-sm text-destructive mt-2">{error}</p>
      )}
      <Button
        type="submit"
        disabled={!stripe || processing}
        className="w-full"
      >
        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Pay <Price value={order.totalWithTax} currencyCode={order.currencyCode} />
      </Button>
    </form>
  );
}

/** Non-Stripe methods still settle through placeOrder -> addPaymentToOrder. */
function PlaceOrderButton({ paymentMethodCode, onOrderChanged }: {
  paymentMethodCode: string;
  onOrderChanged: (message: string) => void;
}) {
  const { order } = useCheckout();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const handleClick = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setProcessing(true);
    setError(null);

    const fail = (message: string) => {
      setError(message);
      setProcessing(false);
      submittingRef.current = false;
    };

    try {
      const prepared = await prepareOrderForPayment();
      if (!prepared.ok) {
        if (prepared.orderChanged) {
          onOrderChanged(prepared.error);
        } else {
          fail(prepared.error);
        }
        return;
      }
      // Redirects to the confirmation page on success.
      await placeOrder(paymentMethodCode);
    } catch (error) {
      const isRedirect = error instanceof Error && (
        error.message.includes('NEXT_REDIRECT') ||
        (error as any).digest?.startsWith('NEXT_REDIRECT')
      );
      if (isRedirect) throw error;
      // Server-action messages are masked in production, so don't show them.
      fail('We could not place your order. Please try again.');
    }
  };

  return (
    <div className="mt-6 space-y-2">
      <Button onClick={handleClick} disabled={processing} className="w-full">
        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Pay <Price value={order.totalWithTax} currencyCode={order.currencyCode} />
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export default function PaymentStep({ onOrderChanged }: PaymentStepProps) {
  const {
    paymentMethods,
    selectedPaymentMethodCode,
    setSelectedPaymentMethodCode,
    setStripePaymentIntentId
  } = useCheckout();
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [stripeError, setStripeError] = useState<string | null>(null);

  const isStripeMethod = (code: string) => {
    return code.toLowerCase().includes('stripe');
  };

  useEffect(() => {
    // Create Stripe payment intent when Stripe method is selected
    if (selectedPaymentMethodCode && isStripeMethod(selectedPaymentMethodCode)) {
      let isCancelled = false;

      const createPaymentIntent = async () => {
        setLoadingStripe(true);
        setStripeError(null);
        setStripeClientSecret(null);

        try {
          const result = await createStripePaymentIntent();

          // Don't update state if component unmounted or payment method changed
          if (isCancelled) return;

          if (result.orderChanged && result.error) {
            // The backend refused ArrangingPayment and no intent was created.
            // Send the customer back to review with the refreshed total rather
            // than leaving them on a payment form that cannot work.
            onOrderChanged(result.error);
            return;
          }

          if (result.success && result.clientSecret) {
            // Validate client secret before setting
            if (result.clientSecret && result.clientSecret.length > 0) {
              setStripeClientSecret(result.clientSecret);
            } else {
              setStripeError('Invalid payment intent received. Please try again.');
            }
          } else {
            const errorMessage = result.error || 'Failed to create payment intent. Please try again.';
            setStripeError(errorMessage);
          }
        } catch (error) {
          if (isCancelled) return;

          const errorMessage = error instanceof Error
            ? error.message
            : 'Failed to create payment intent. Please try again.';
          setStripeError(errorMessage);
        } finally {
          if (!isCancelled) {
            setLoadingStripe(false);
          }
        }
      };

      createPaymentIntent();

      // Cleanup function to prevent state updates if component unmounts or payment method changes
      return () => {
        isCancelled = true;
      };
    } else {
      setStripeClientSecret(null);
      setStripeError(null);
      setLoadingStripe(false);
    }
  }, [selectedPaymentMethodCode]);

  if (paymentMethods.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No payment methods available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="font-semibold">Select payment method</h3>

      <RadioGroup value={selectedPaymentMethodCode || ''} onValueChange={setSelectedPaymentMethodCode}>
        {paymentMethods.map((method) => (
          <Label key={method.code} htmlFor={method.code} className="cursor-pointer">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <RadioGroupItem value={method.code} id={method.code} />
                <CreditCard className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-medium">{method.name}</p>
                  {method.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {method.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </Label>
        ))}
      </RadioGroup>

      {selectedPaymentMethodCode && isStripeMethod(selectedPaymentMethodCode) ? (
        <div className="mt-6">
          {loadingStripe ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-2">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading payment form...</p>
            </div>
          ) : stripeError ? (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive font-medium">Error loading payment form</p>
              <p className="text-sm text-destructive/80 mt-1">{stripeError}</p>
            </div>
          ) : stripeClientSecret ? (
            <StripeProvider clientSecret={stripeClientSecret}>
              <StripePaymentForm
                onPaymentConfirmed={(paymentIntentId) => {
                  setStripePaymentIntentId(paymentIntentId);
                }}
              />
            </StripeProvider>
          ) : (
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">Preparing payment form...</p>
            </div>
          )}
        </div>
      ) : selectedPaymentMethodCode && !isStripeMethod(selectedPaymentMethodCode) ? (
        <PlaceOrderButton
          paymentMethodCode={selectedPaymentMethodCode}
          onOrderChanged={onOrderChanged}
        />
      ) : null}
    </div>
  );
}
