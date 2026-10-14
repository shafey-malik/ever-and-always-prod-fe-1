'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { refreshCartCache } from '@/app/checkout/actions';

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 60_000;

/**
 * The customer arrives here straight from Stripe, usually before the webhook has
 * settled the order. While it is still ArrangingPayment, re-render the server
 * component every few seconds so the page turns into "Order Confirmed!" by itself.
 */
export function OrderStatusPoller({ pending, settled }: { pending: boolean; settled: boolean }) {
    const router = useRouter();
    const startedAt = useRef(Date.now());
    const cartRefreshed = useRef(false);
    const [timedOut, setTimedOut] = useState(false);

    useEffect(() => {
        if (!pending) return;
        const id = setInterval(() => {
            if (Date.now() - startedAt.current > POLL_TIMEOUT_MS) {
                clearInterval(id);
                setTimedOut(true);
                return;
            }
            router.refresh();
        }, POLL_INTERVAL_MS);
        return () => clearInterval(id);
    }, [pending, router]);

    // The header's cart badge is cached; drop it once the order is no longer active.
    useEffect(() => {
        if (!settled || cartRefreshed.current) return;
        cartRefreshed.current = true;
        refreshCartCache().catch(() => {});
    }, [settled]);

    if (pending && timedOut) {
        return (
            <p className="text-sm text-muted-foreground mt-2">
                This is taking longer than usual. You will receive an email as soon as your payment is
                confirmed — there is no need to pay again.
            </p>
        );
    }
    return null;
}
