'use client';

import { useState, useEffect } from 'react';
import { UI } from '@/data/config';

/**
 * Dark status strip directly under the header.
 *
 * Open  → gold dot + "Today's wholesale rates" + live date · time.
 * Closed → red dot + the broker's closed message + live date · time.
 *
 * The clock is rendered only after mount to avoid an SSR/hydration mismatch
 * (server and client would otherwise format slightly different times).
 *
 * Props:
 *   isOpen    {boolean}
 *   message   {string}  – EN status message (shown when closed)
 *   messageUr {string}  – UR status message (shown when closed)
 */
export default function MarketStatusBar({ isOpen, message, messageUr }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const date = now
    ? now.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })
    : '';
  const time = now
    ? now.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full px-4 py-[10px] bg-green-dark border-t border-white/10
                 flex items-center justify-between gap-[10px] text-white"
    >
      {/* Left: dot + label */}
      <span className="inline-flex items-center gap-[8px] font-bold text-[13px] tracking-[0.02em]">
        <span
          className={[
            'inline-block w-[8px] h-[8px] rounded-full flex-shrink-0',
            isOpen ? 'bg-gold' : 'bg-danger',
          ].join(' ')}
          aria-hidden="true"
        />
        {isOpen ? UI.todaysRates : (message || UI.marketClosed)}
        {!isOpen && messageUr && (
          <span className="font-ur text-[12px] opacity-90 ms-[6px]">{messageUr}</span>
        )}
      </span>

      {/* Right: live date · time */}
      {now && (
        <span className="text-[12.5px] text-white/[0.82] tabular-nums whitespace-nowrap">
          {date} · {time}
        </span>
      )}
    </div>
  );
}
