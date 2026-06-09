'use client';

import { useState, useEffect } from 'react';

/**
 * Admin announcement editor card.
 * Lets the broker turn the client-board announcement banner on/off and edit
 * its EN + UR text (e.g. "All types of Kabuli Chana available").
 *
 * Props:
 *   broker   {object|null} – current broker data (announcement* fields)
 *   onSave   {function}    – called with { announcement, announcement_ur, announcement_active }
 *   loading  {boolean}
 */
export default function AnnouncementForm({ broker, onSave, loading }) {
  const [active, setActive] = useState(false);
  const [textEn, setTextEn] = useState('');
  const [textUr, setTextUr] = useState('');

  // Seed from broker data once it loads
  useEffect(() => {
    if (broker) {
      setActive(Boolean(broker.announcement_active));
      setTextEn(broker.announcement     || '');
      setTextUr(broker.announcement_ur  || '');
    }
  }, [broker]);

  function handleToggle() {
    const next = !active;
    setActive(next);
    onSave({ announcement: textEn.trim(), announcement_ur: textUr.trim(), announcement_active: next });
  }

  function handleSave() {
    onSave({ announcement: textEn.trim(), announcement_ur: textUr.trim(), announcement_active: active });
  }

  return (
    <div className="bg-card border border-border rounded-[11px] p-[13px] mb-[12px]">

      {/* Header row + toggle */}
      <div className="flex items-center justify-between mb-[10px]">
        <span className="text-[12px] font-bold text-green uppercase tracking-[0.4px]">
          📣 Announcement
        </span>

        <label className="relative inline-block w-[48px] h-[26px] cursor-pointer flex-shrink-0"
               title={active ? 'Showing on client board — click to hide' : 'Hidden — click to show'}>
          <input
            type="checkbox"
            checked={active}
            onChange={handleToggle}
            disabled={loading}
            className="peer sr-only"
          />
          <div className="absolute inset-0 rounded-full transition-colors duration-200
                          bg-[#c9d0cb] peer-checked:bg-[#22c55e] peer-disabled:opacity-50" />
          <div className="absolute top-[3px] left-[3px] w-[20px] h-[20px] bg-white rounded-full
                          shadow-sm transition-transform duration-200 peer-checked:translate-x-[22px]" />
        </label>
      </div>

      <p className="text-[12px] font-semibold mb-[10px]">
        Banner is currently{' '}
        <span className={active ? 'text-[#16a34a]' : 'text-muted'}>
          {active ? 'VISIBLE' : 'HIDDEN'}
        </span>
        {' '}on the client board
      </p>

      {/* EN text */}
      <div className="flex flex-col gap-[4px] mb-[8px]">
        <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
          Announcement (EN)
        </label>
        <input
          type="text"
          value={textEn}
          onChange={(e) => setTextEn(e.target.value)}
          placeholder="All types of Kabuli Chana available"
          disabled={loading}
          className="border border-border rounded-[7px] px-[10px] py-[8px]
                     text-[13px] text-text font-[inherit] outline-none
                     focus:border-green transition-colors disabled:opacity-50 w-full"
        />
      </div>

      {/* UR text */}
      <div className="flex flex-col gap-[4px] mb-[10px]">
        <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
          Announcement (UR)
        </label>
        <input
          type="text"
          dir="rtl"
          value={textUr}
          onChange={(e) => setTextUr(e.target.value)}
          placeholder="ہر قسم کا کابلی چنا دستیاب ہے"
          disabled={loading}
          className="font-ur border border-border rounded-[7px] px-[10px] py-[8px]
                     text-[14px] text-text outline-none text-right
                     focus:border-green transition-colors disabled:opacity-50 w-full"
        />
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={loading}
        className="w-full bg-green hover:bg-green-dark text-white font-bold
                   text-[13px] rounded-[7px] py-[10px] transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving…' : 'Save Announcement'}
      </button>
    </div>
  );
}
