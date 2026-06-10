'use client';

import { useState, useEffect } from 'react';
import { getSocket } from '@/lib/socket';

/**
 * Tracks live connection health for the rate board.
 *
 * Returns `online` (boolean). It starts true and only flips to false on a real
 * loss signal — the browser 'offline' event or a Socket.io 'disconnect' — so the
 * banner never flashes during the initial (pre-connect) render. It flips back to
 * true on 'online' / socket 'connect', which Socket.io fires automatically on
 * auto-reconnect.
 */
export function useConnection() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const s = getSocket();
    const goOffline = () => setOnline(false);
    const goOnline  = () => setOnline(true);

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    s.on('disconnect', goOffline);
    s.on('connect', goOnline);

    // Respect an OS that is already offline at mount.
    if (typeof navigator !== 'undefined' && navigator.onLine === false) setOnline(false);

    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
      s.off('disconnect', goOffline);
      s.off('connect', goOnline);
    };
  }, []);

  return online;
}
