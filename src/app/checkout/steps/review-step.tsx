'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MapPin, Truck, Receipt, Edit } from 'lucide-react';
import { useCheckout } from '../checkout-provider';
import { Price } from '@/components/commerce/price';

interface ReviewStepProps {
  onEditStep: (step: 'shipping' | 'delivery') => void;
  onComplete: () => void;
  /** Why the customer was sent back here from the payment step, if they were. */
  notice?: string | null;
}

/**
 * Read-only summary. Nothing here touches payment or order state — the order
 * only enters ArrangingPayment when the payment step opens, so the cart stays
 * editable and abandoning at this step can never leave a charge behind.
 */
export default function ReviewStep({ onEditStep, onComplete, notice }: ReviewStepProps) {
  const { order } = useCheckout();

  const isComplete = !!order.shippingAddress?.streetLine1 && !!order.shippingLines?.length;

  return (
    <div className="space-y-6">
      <h3 className="font-semibold text-lg">Review your order</h3>

      {notice && (
        <div role="alert" className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
          <p className="text-sm text-destructive font-medium">Please review your order</p>
          <p className="text-sm text-destructive/80 mt-1">{notice}</p>
          <Link href="/cart" className="text-sm underline mt-2 inline-block">
            Edit cart
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Shipping Address */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <h4 className="font-medium">Shipping Address</h4>
          </div>
          {order.shippingAddress ? (
            <div className="text-sm space-y-3">
              <div>
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.streetLine1}
                  {order.shippingAddress.streetLine2 && `, ${order.shippingAddress.streetLine2}`}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
                </p>
                <p className="text-muted-foreground">{order.shippingAddress.country}</p>
                <p className="text-muted-foreground">{order.shippingAddress.phoneNumber}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEditStep('shipping')}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No shipping address set</p>
          )}
        </div>

        {/* Delivery Method */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-muted-foreground" />
            <h4 className="font-medium">Delivery Method</h4>
          </div>
          {order.shippingLines && order.shippingLines.length > 0 ? (
            <div className="text-sm space-y-3">
              <div>
                <p className="font-medium">{order.shippingLines[0].shippingMethod.name}</p>
                <p className="text-muted-foreground">
                  {order.shippingLines[0].priceWithTax === 0
                    ? 'FREE'
                    : <Price value={order.shippingLines[0].priceWithTax} currencyCode={order.currencyCode} />}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEditStep('delivery')}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No delivery method selected</p>
          )}
        </div>

        {/* Totals */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-muted-foreground" />
            <h4 className="font-medium">Order Total</h4>
          </div>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <Price value={order.subTotalWithTax} currencyCode={order.currencyCode} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <Price value={order.shippingWithTax} currencyCode={order.currencyCode} />
            </div>
            <div className="flex justify-between font-semibold pt-1">
              <span>Total</span>
              <span data-testid="review-total">
                <Price value={order.totalWithTax} currencyCode={order.currencyCode} />
              </span>
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={onComplete}
        disabled={!isComplete}
        size="lg"
        className="w-full"
      >
        Continue to payment
      </Button>

      {!isComplete && (
        <p className="text-sm text-destructive text-center">
          Please complete all previous steps before continuing to payment
        </p>
      )}
    </div>
  );
}
