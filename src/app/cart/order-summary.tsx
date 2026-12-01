import Link from 'next/link';
import {Lock} from 'lucide-react';
import {Price} from '@/components/commerce/price';

type ActiveOrder = {
    id: string;
    currencyCode: string;
    subTotalWithTax: number;
    shippingWithTax: number;
    totalWithTax: number;
    discounts?: Array<{
        description: string;
        amountWithTax: number;
    }> | null;
};

export async function OrderSummary({activeOrder}: { activeOrder: ActiveOrder }) {
    return (
        <div className="rounded-2xl border border-[hsl(var(--secondary)/0.25)] bg-[hsl(var(--card))] p-6 sm:p-7 shadow-(--shadow-card) lg:sticky lg:top-28">
            <h2 className="font-luxury-serif text-2xl font-light text-[hsl(var(--foreground))] mb-5">Summary</h2>

            <div className="space-y-3 mb-5 font-luxury-sans">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>
                        <Price value={activeOrder.subTotalWithTax} currencyCode={activeOrder.currencyCode}/>
                    </span>
                </div>
                {activeOrder.discounts && activeOrder.discounts.length > 0 && (
                    <>
                        {activeOrder.discounts.map((discount, index) => (
                            <div key={index} className="flex justify-between text-sm text-[hsl(145_45%_32%)] dark:text-[hsl(145_45%_60%)]">
                                <span>{discount.description}</span>
                                <span>
                                    <Price value={discount.amountWithTax} currencyCode={activeOrder.currencyCode}/>
                                </span>
                            </div>
                        ))}
                    </>
                )}
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                        {activeOrder.shippingWithTax > 0
                            ? <Price value={activeOrder.shippingWithTax} currencyCode={activeOrder.currencyCode}/>
                            : 'Calculated at checkout'}
                    </span>
                </div>
            </div>

            <div className="border-t border-[hsl(var(--border))] pt-5 mb-6">
                <div className="flex items-baseline justify-between">
                    <span className="font-luxury-sans text-[11px] tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))]">Total</span>
                    <span className="font-luxury-serif text-2xl text-[hsl(var(--foreground))] tabular-nums">
                        <Price value={activeOrder.totalWithTax} currencyCode={activeOrder.currencyCode}/>
                    </span>
                </div>
            </div>

            <Link
                href="/checkout"
                className="flex w-full items-center justify-center h-13 rounded-sm bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] font-luxury-sans text-[11px] tracking-[0.24em] uppercase transition-[filter,transform] duration-200 hover:brightness-125 active:scale-[0.98]"
            >
                Proceed to Checkout
            </Link>
            <Link
                href="/"
                className="mt-3 flex w-full items-center justify-center h-11 font-luxury-sans text-[11px] tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
                Continue Shopping
            </Link>
            <p className="mt-4 pt-4 border-t border-[hsl(var(--border))] flex items-center justify-center gap-2 font-luxury-sans text-[11px] text-[hsl(var(--muted-foreground))]">
                <Lock className="w-3.5 h-3.5 text-[hsl(var(--secondary-rich))]" />
                Secure checkout
            </p>
        </div>
    );
}
