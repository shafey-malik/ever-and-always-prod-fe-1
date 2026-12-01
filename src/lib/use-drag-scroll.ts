'use client';

import { useEffect, type RefObject } from 'react';

/**
 * Lets a mouse drag a horizontally-scrolling row, the way a finger already can.
 *
 * Rows that hide their scrollbar (option strips, tab bars) are otherwise unreachable
 * with a mouse — e.g. in desktop responsive mode or on a laptop without a trackpad.
 * Touch keeps the browser's native scrolling; the vertical wheel is left alone so
 * page scrolling never gets trapped. A click that ends a drag is swallowed, so
 * dragging across an option doesn't select it.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    let moved = false;
    let pointerId = -1;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (el.scrollWidth <= el.clientWidth) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      pointerId = e.pointerId;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return; // small threshold so normal clicks still work
      if (!moved) {
        moved = true;
        el.setPointerCapture(pointerId);
        el.style.scrollSnapType = 'none'; // follow the pointer 1:1 while dragging
        el.style.cursor = 'grabbing';
      }
      el.scrollLeft = startScroll - dx;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        el.style.cursor = '';
        // Restore snapping, then let it settle on the nearest option
        el.style.scrollSnapType = '';
      }
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [ref]);
}
