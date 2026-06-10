'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker once on the client (production-safe).
 * Renders nothing. Required for PWA installability + offline shell.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {
      /* registration failure is non-fatal — app still works online */
    });
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);

  return null;
}
