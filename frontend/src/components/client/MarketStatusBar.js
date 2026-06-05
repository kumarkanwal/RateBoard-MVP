'use client';

/**
 * Displays market open / closed status below the header.
 * Green = open, red = closed.
 *
 * Props:
 *   isOpen    {boolean}
 *   message   {string}  – EN status message
 *   messageUr {string}  – UR status message
 */
export default function MarketStatusBar({ isOpen, message, messageUr }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'w-full px-4 py-[9px]',
        'flex items-center justify-between gap-3',
        'text-white text-[12.5px] font-semibold',
        isOpen
          ? 'bg-[#166a40]'       // green-mid
          : 'bg-[#b91c1c]',      // deep red
      ].join(' ')}
    >
      {/* Left: icon + EN message */}
      <div className="flex items-center gap-[7px]">
        <span
          className={[
            'inline-block w-[8px] h-[8px] rounded-full flex-shrink-0',
            isOpen ? 'bg-[#4ade80] shadow-[0_0_6px_#4ade80]' : 'bg-[#fca5a5]',
          ].join(' ')}
          aria-hidden="true"
        />
        <span>{isOpen ? '🟢' : '🔴'} {message}</span>
      </div>

      {/* Right: UR message */}
      {messageUr && (
        <span className="font-ur text-[12px] text-right leading-[1.5] opacity-90">
          {messageUr}
        </span>
      )}
    </div>
  );
}
