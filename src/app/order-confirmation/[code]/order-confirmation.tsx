import { connection } from 'next/server';
import { query } from '@/lib/vendure/api';
import { graphql } from '@/graphql';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { Price } from '@/components/commerce/price';
import { notFound } from "next/navigation";
import { OrderStatusPoller } from './order-status-poller';

const GetOrderByCodeQuery = graphql(`
    query GetOrderByCode($code: String!) {
        orderByCode(code: $code) {
            id
            code
            state
            totalWithTax
            currencyCode
            lines {
                id
                productVariant {
                    id
                    name
                    product {
                        id
                        name
                        slug
                        featuredAsset {
                            id
                            preview
                        }
                    }
                }
                quantity
                linePriceWithTax
            }
            shippingAddress {
                fullName
                streetLine1
                streetLine2
                city
                province
                postalCode
                country
            }
        }
    }
`);

export async function OrderConfirmation({ params, searchParams }: PageProps<'/order-confirmation/[code]'>) {
    const { code } = await params;
    // Stripe appends this when it returns the customer from a 3D Secure redirect.
    const { redirect_status: redirectStatus } = await searchParams;
    let order;

    try {
        const { data } = await query(GetOrderByCodeQuery, { code }, { useAuthToken: true });
        order = data.orderByCode;
    }
    catch (error) {
        notFound();
    }

    if (!order) {
        notFound();
    }

    const isPaymentSettled = order.state === 'PaymentSettled' || order.state === 'PaymentAuthorized' ||
        order.state === 'Shipped' || order.state === 'Delivered' || order.state === 'PartiallyShipped' ||
        order.state === 'PartiallyDelivered';
    // A failed or abandoned bank authentication leaves the order unpaid and still
    // active, so the customer can go back to checkout and try again.
    const isPaymentFailed = !isPaymentSettled && order.state === 'ArrangingPayment' && redirectStatus === 'failed';
    const isPaymentPending = order.state === 'ArrangingPayment' && !isPaymentFailed;

    return (
        <div className="container mx-auto px-4 py-8 sm:py-12">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-8">
                    {isPaymentFailed ? (
                        <XCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
                    ) : (
                        <CheckCircle2 className={`h-16 w-16 mx-auto mb-4 ${isPaymentSettled ? 'text-green-500' : 'text-yellow-500'}`} />
                    )}
                    <h1 className="text-3xl font-bold mb-2">
                        {isPaymentSettled ? 'Order Confirmed!' : isPaymentFailed ? 'Payment Not Completed' : 'Payment Processing'}
                    </h1>
                    <p className="text-muted-foreground">
                        {isPaymentFailed
                            ? 'Your bank did not authorize the payment and you have not been charged. Your order number is '
                            : isPaymentPending
                            ? 'Your payment is being processed. You will receive a confirmation email once complete. Your order number is '
                            : 'Thank you for your order. Your order number is '}
                        <span className="font-semibold">{order.code}</span>
                    </p>
                    <OrderStatusPoller pending={isPaymentPending} settled={isPaymentSettled} />
                </div>

                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {order.lines.map((line) => (
                            <div key={line.id} className="flex gap-3 sm:gap-4 items-center">
                                {line.productVariant.product.featuredAsset && (
                                    <div className="flex-shrink-0">
                                        <Image
                                            src={line.productVariant.product.featuredAsset.preview}
                                            alt={line.productVariant.name}
                                            width={80}
                                            height={80}
                                            className="rounded object-cover h-16 w-16 sm:h-20 sm:w-20 object-center"
                                        />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium">{line.productVariant.product.name}</p>
                                    {line.productVariant.name !== line.productVariant.product.name && (
                                        <p className="text-sm text-muted-foreground">
                                            {line.productVariant.name}
                                        </p>
                                    )}
                                    <p className="text-sm text-muted-foreground sm:hidden mt-1">
                                        Qty: {line.quantity}
                                    </p>
                                </div>
                                <div className="hidden sm:block text-center w-16">
                                    <p className="text-sm text-muted-foreground">Qty</p>
                                    <p className="font-medium">{line.quantity}</p>
                                </div>
                                <div className="text-right w-auto sm:w-24 flex-shrink-0">
                                    <p className="font-semibold">
                                        <Price value={line.linePriceWithTax} currencyCode={order.currencyCode} />
                                    </p>
                                </div>
                            </div>
                        ))}

                        <Separator />

                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>
                                <Price value={order.totalWithTax} currencyCode={order.currencyCode} />
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {order.shippingAddress && (
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Shipping Address</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="font-medium">{order.shippingAddress.fullName}</p>
                            <p className="text-sm text-muted-foreground mt-1">
                                {order.shippingAddress.streetLine1}
                                {order.shippingAddress.streetLine2 && `, ${order.shippingAddress.streetLine2}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {order.shippingAddress.city}, {order.shippingAddress.province}{' '}
                                {order.shippingAddress.postalCode}
                            </p>
                            <p className="text-sm text-muted-foreground">{order.shippingAddress.country}</p>
                        </CardContent>
                    </Card>
                )}

                <div className="flex gap-4">
                    {isPaymentFailed && (
                        <Button asChild className="flex-1">
                            <Link href="/checkout">Return to checkout</Link>
                        </Button>
                    )}
                    <Button asChild variant={isPaymentFailed ? 'outline' : 'default'} className="flex-1">
                        <Link href="/">Continue Shopping</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
