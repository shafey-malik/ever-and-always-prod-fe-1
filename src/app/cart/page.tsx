import type {Metadata} from 'next';
import {Cart} from "@/app/cart/cart";
import {Suspense} from "react";
import {CartSkeleton} from "@/components/shared/skeletons/cart-skeleton";
import {noIndexRobots} from '@/lib/metadata';

export const metadata: Metadata = {
    title: 'Shopping Cart',
    description: 'Review items in your shopping cart.',
    robots: noIndexRobots(),
};

export default function CartPage(_props: PageProps<'/cart'>) {
    return (
        <div className="container mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-16">
            <div className="mb-8 sm:mb-12">
                <p className="flex items-center gap-3 font-luxury-sans text-[10px] tracking-[0.3em] uppercase text-[hsl(var(--gold-ink))]">
                    <span className="h-px w-8 bg-[hsl(var(--secondary))]" />
                    Your Selection
                </p>
                <h1 className="mt-3 font-luxury-serif text-[2.1rem] sm:text-5xl font-light tracking-[-0.01em] text-[hsl(var(--foreground))]">
                    Shopping <span className="italic text-[hsl(var(--secondary-rich))]">Bag</span>
                </h1>
            </div>

            <Suspense fallback={<CartSkeleton />}>
                <Cart/>
            </Suspense>
        </div>
    );
}
