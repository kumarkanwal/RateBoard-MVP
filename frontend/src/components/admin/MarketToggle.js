'use client';

import { useState } from 'react';

/**
 * Market open/closed toggle card.
 * Matches the admin design: card with status indicator, toggle switch,
 * and optional custom message input.
 *
 * Props:
 *   isOpen      {boolean}
 *   message     {string}   – EN status message
 *   messageUr   {string}   – UR status message
 *   onToggle    {function} – called with (isOpen, message, messageUr)
 *   loading     {boolean}
 */
export default function MarketToggle({ isOpen, message, messageUr, onToggle, loading }) {
  const [msg,   setMsg]   = useState(message   || '');
  const [msgUr, setMsgUr] = useState(messageUr || '');

  function handleToggle() {
    onToggle(!isOpen, msg, msgUr);
  }

  return (
    <div className="bg-card border border-border rounded-[11px] p-[13px] mb-[12px]">

      {/* Header row */}
      <div className="flex items-center justify-between mb-[10px]">
        <div className="flex items-center gap-[7px]">
          <span
            className={[
              'inline-block w-[8px] h-[8px] rounded-full flex-shrink-0',
              isOpen ? 'bg-[#22c55e]' : 'bg-danger',
            ].join(' ')}
            aria-hidden="true"
          />
          <span className="text-[12px] font-bold text-green uppercase tracking-[0.4px]">
            🟢 Market Status
          </span>
        </div>

        {/* Toggle switch */}
        <label className="relative inline-block w-[48px] h-[26px] cursor-pointer flex-shrink-0">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={handleToggle}
            disabled={loading}
            className="peer sr-only"
          />
          {/* Track */}
          <div
            className="absolute inset-0 rounded-full transition-colors duration-200
                       bg-[#c9d0cb] peer-checked:bg-[#22c55e]
                       peer-disabled:opacity-50"
          />
          {/* Thumb */}
          <div
            className="absolute top-[3px] left-[3px] w-[20px] h-[20px]
                       bg-white rounded-full shadow-sm
                       transition-transform duration-200
                       peer-checked:translate-x-[22px]"
          />
        </label>
      </div>

      {/* Status badge */}
      <p className="text-[12px] font-semibold mb-[10px]">
        Market is currently{' '}
        <span className={isOpen ? 'text-[#16a34a]' : 'text-danger'}>
          {isOpen ? 'OPEN' : 'CLOSED'}
        </span>
      </p>

      {/* EN message input */}
      <div className="flex flex-col gap-[4px] mb-[8px]">
        <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
          Status Message (EN)
        </label>
        <input
          type="text"
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Market is open. Rates updated daily."
          disabled={loading}
          className="border border-border rounded-[7px] px-[10px] py-[8px]
                     text-[13px] text-text font-[inherit] outline-none
                     focus:border-green transition-colors disabled:opacity-50 w-full"
        />
      </div>

      {/* UR message input */}
      <div className="flex flex-col gap-[4px]">
        <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
          Status Message (UR)
        </label>
        <input
          type="text"
          dir="rtl"
          value={msgUr}
          onChange={(e) => setMsgUr(e.target.value)}
          placeholder="مارکیٹ کھلی ہے۔"
          disabled={loading}
          className="font-ur border border-border rounded-[7px] px-[10px] py-[8px]
                     text-[14px] text-text outline-none text-right
                     focus:border-green transition-colors disabled:opacity-50 w-full"
        />
      </div>
    </div>
  );
}
