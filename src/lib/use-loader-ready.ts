'use client';

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    /** Set by the site loader scripts once the page is revealed (or immediately when the loader is skipped) */
    __eaReady?: boolean;
  }
}

/**
 * True once the loading screen has started to lift (it shows on every full page
 * load; client-side navigations keep the flag set). Lets entrance animations and
 * first-visit prompts wait until the page is actually visible.
 *
 * Starts false on server and client alike, so hydration always matches.
 */
export function useLoaderReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.__eaReady) {
      setReady(true);
      return;
    }
    const onReady = () => setReady(true);
    window.addEventListener('ea:ready', onReady, { once: true });
    return () => window.removeEventListener('ea:ready', onReady);
  }, []);

  return ready;
}
