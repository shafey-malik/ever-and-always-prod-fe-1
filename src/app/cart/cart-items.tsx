import Link from 'next/link';
import { Minus, Plus, X } from 'lucide-react';
import { Price } from '@/components/commerce/price';
import { removeFromCart, adjustQuantity } from './actions';
import { CartItemImage } from '@/components/commerce/cart-item-image';
import { DeliveryNotice } from '@/components/commerce/delivery-notice';
import { DiamondShape } from '@/components/diamond/diamond-shape';

type ActiveOrder = {
    id: string;
    currencyCode: string;
    lines: Array<{
        id: string;
        quantity: number;
        unitPriceWithTax: number;
        linePriceWithTax: number;
        productVariant: {
            id: string;
            name: string;
            sku: string;
            facetValues?: Array<{ code: string }>;
            product: {
                name: string;
                slug: string;
                facetValues?: Array<{ code: string }>;
                featuredAsset?: {
                    preview: string;
                } | null;
            };
        };
    }>;
};

export async function CartItems({ activeOrder }: { activeOrder: ActiveOrder | null }) {
    if (!activeOrder || activeOrder.lines.length === 0) {
        return (
            <div className="flex flex-col items-center text-center py-16 sm:py-24">
                <DiamondShape shape="round" className="w-12 h-12 text-[hsl(var(--secondary-rich))] opacity-80" />
                <h2 className="mt-6 font-luxury-serif text-3xl sm:text-4xl font-light text-[hsl(var(--foreground))]">
                    Your bag is empty
                </h2>
                <p className="mt-3 max-w-sm font-luxury-sans text-sm sm:text-base font-light leading-relaxed text-[hsl(var(--muted-foreground))]">
                    Every forever starts somewhere. Explore the collection, or design a ring that is entirely yours.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <Link
                        href="/engagement-rings"
                        className="inline-flex items-center justify-center h-12 px-8 rounded-sm bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] font-luxury-sans text-[11px] tracking-[0.22em] uppercase transition-[filter,transform] duration-200 hover:brightness-125 active:scale-[0.98]"
                    >
                        Explore Engagement Rings
                    </Link>
                    <Link
                        href="/custom"
                        className="inline-flex items-center justify-center h-12 px-8 rounded-sm border border-[hsl(var(--foreground)/0.2)] text-[hsl(var(--foreground)/0.85)] font-luxury-sans text-[11px] tracking-[0.22em] uppercase transition-[border-color,color,transform] duration-200 hover:border-[hsl(var(--secondary))] hover:text-[hsl(var(--gold-ink))] active:scale-[0.98]"
                    >
                        Design Your Own
                    </Link>
                </div>
            </div>
        );
    }

    const pieces = activeOrder.lines.reduce((n, l) => n + l.quantity, 0);

    return (
        <div className="lg:col-span-2">
            <p className="mb-4 font-luxury-sans text-[11px] tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))]">
                {pieces} {pieces === 1 ? 'piece' : 'pieces'}
            </p>
            <ul className="divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))]">
                {activeOrder.lines.map((line) => (
                    <li key={line.id} className="flex gap-4 sm:gap-6 py-5 sm:py-6">
                        <CartItemImage
                            imageUrl={line.productVariant.product.featuredAsset?.preview}
                            alt={line.productVariant.name}
                            productSlug={line.productVariant.product.slug}
                        />

                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <Link
                                        href={`/product/${line.productVariant.product.slug}`}
                                        className="font-luxury-serif text-lg sm:text-xl leading-snug text-[hsl(var(--foreground))] hover:text-[hsl(var(--gold-ink))] transition-colors"
                                    >
                                        {line.productVariant.product.name}
                                    </Link>
                                    {line.productVariant.name !== line.productVariant.product.name && (
                                        <p className="mt-1 font-luxury-sans text-sm text-[hsl(var(--muted-foreground))]">
                                            {line.productVariant.name}
                                        </p>
                                    )}
                                    <p className="mt-1 font-luxury-sans text-[11px] tracking-[0.12em] uppercase text-[hsl(var(--muted-foreground)/0.8)]">
                                        SKU {line.productVariant.sku}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="font-luxury-serif text-lg sm:text-xl text-[hsl(var(--foreground))] tabular-nums">
                                        <Price value={line.linePriceWithTax} currencyCode={activeOrder.currencyCode} />
                                    </p>
                                    {line.quantity > 1 && (
                                        <p className="mt-0.5 font-luxury-sans text-xs text-[hsl(var(--muted-foreground))] tabular-nums">
                                            <Price value={line.unitPriceWithTax} currencyCode={activeOrder.currencyCode} /> each
                                        </p>
                                    )}
                                </div>
                            </div>

                            <DeliveryNotice
                                facetValues={[...(line.productVariant.product.facetValues || []), ...(line.productVariant.facetValues || [])]}
                                className="mt-3 inline-flex w-full sm:w-auto"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mt-4">
                                {/* Quantity stepper */}
                                <div className="inline-flex items-center h-10 rounded-full border border-[hsl(var(--border))]">
                                    <form
                                        action={async () => {
                                            'use server';
                                            await adjustQuantity(line.id, Math.max(1, line.quantity - 1));
                                        }}
                                    >
                                        <button
                                            type="submit"
                                            aria-label="Decrease quantity"
                                            disabled={line.quantity <= 1}
                                            className="w-10 h-10 flex items-center justify-center rounded-full text-[hsl(var(--foreground)/0.7)] hover:text-[hsl(var(--foreground))] disabled:opacity-30 disabled:cursor-not-allowed active:scale-90 transition-transform cursor-pointer"
                                        >
                                            <Minus className="h-3.5 w-3.5" />
                                        </button>
                                    </form>
                                    <span className="w-8 text-center font-luxury-sans text-sm tabular-nums">{line.quantity}</span>
                                    <form
                                        action={async () => {
                                            'use server';
                                            await adjustQuantity(line.id, line.quantity + 1);
                                        }}
                                    >
                                        <button
                                            type="submit"
                                            aria-label="Increase quantity"
                                            className="w-10 h-10 flex items-center justify-center rounded-full text-[hsl(var(--foreground)/0.7)] hover:text-[hsl(var(--foreground))] active:scale-90 transition-transform cursor-pointer"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                        </button>
                                    </form>
                                </div>

                                <form
                                    action={async () => {
                                        'use server';
                                        await removeFromCart(line.id);
                                    }}
                                >
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 h-10 px-2 font-luxury-sans text-[11px] tracking-[0.18em] uppercase text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition-colors cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                        Remove
                                    </button>
                                </form>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
