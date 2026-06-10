'use client';

import { UI } from '@/data/config';
import { useConnection } from '@/hooks/useConnection';

/**
 * Fixed banner shown when the connection drops. Auto-hides on reconnect
 * (Socket.io reconnects automatically; useProducts refetches to resync).
 */
export default function OfflineBanner() {
  const online = useConnection();
  if (online) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed bottom-0 inset-x-0 z-50 bg-danger text-white
                 px-4 py-[10px] flex items-center justify-center gap-[8px]
                 text-[13px] font-semibold shadow-[0_-4px_12px_-6px_rgba(0,0,0,0.4)]"
    >
      <span
        className="inline-block w-[14px] h-[14px] border-2 border-white/40
                   border-t-white rounded-full animate-spin"
        aria-hidden="true"
      />
      {UI.offlineBanner}
    </div>
  );
}
