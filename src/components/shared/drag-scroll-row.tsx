'use client';

import { useRef, type ReactNode } from 'react';
import { useDragScroll } from '@/lib/use-drag-scroll';

/** A horizontally-scrolling row a mouse can drag as easily as a finger can swipe. */
export function DragScrollRow({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDragScroll(ref);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
