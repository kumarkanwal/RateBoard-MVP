'use client';

import { VIEW_MODES } from '@/data/config';

/**
 * List / Card view toggle.
 * Reads and writes view preference to localStorage.
 *
 * Props:
 *   view     {string}   – current view mode ('list' | 'card')
 *   onChange {function} – called with new view mode string
 */
export default function ViewToggle({ view, onChange }) {
  return (
    <div className="flex bg-bg rounded-[8px] p-[3px] gap-[3px]">

      {/* List view button */}
      <button
        type="button"
        onClick={() => onChange(VIEW_MODES.list)}
        aria-pressed={view === VIEW_MODES.list}
        className={[
          'flex-1 flex items-center justify-center gap-[5px]',
          'rounded-[6px] px-[6px] py-[8px]',
          'text-[12px] font-semibold transition-colors duration-200',
          'min-h-[44px]',                     // touch target ≥ 44px
          view === VIEW_MODES.list
            ? 'bg-green text-white'
            : 'bg-transparent text-muted hover:text-green',
        ].join(' ')}
      >
        <ListIcon />
        List View
      </button>

      {/* Card view button */}
      <button
        type="button"
        onClick={() => onChange(VIEW_MODES.card)}
        aria-pressed={view === VIEW_MODES.card}
        className={[
          'flex-1 flex items-center justify-center gap-[5px]',
          'rounded-[6px] px-[6px] py-[8px]',
          'text-[12px] font-semibold transition-colors duration-200',
          'min-h-[44px]',
          view === VIEW_MODES.card
            ? 'bg-green text-white'
            : 'bg-transparent text-muted hover:text-green',
        ].join(' ')}
      >
        <GridIcon />
        Card Grid
      </button>
    </div>
  );
}

function ListIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <line x1="9" y1="6"  x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="4" cy="6"  r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3"  y="3"  width="7" height="7" rx="1" />
      <rect x="14" y="3"  width="7" height="7" rx="1" />
      <rect x="3"  y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}
