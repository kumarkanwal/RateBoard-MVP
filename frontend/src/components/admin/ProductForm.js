'use client';

import { useState, useRef, useEffect } from 'react';
import { UNITS } from '@/data/config';

/**
 * Inline "Add Product" form — slides open above the product list.
 * Matches design exactly: 2-col grid, EN name, UR name, price, unit.
 *
 * Props:
 *   open     {boolean}
 *   onClose  {function}
 *   onSubmit {function} – called with { name_en, name_ur, price, unit }
 *   loading  {boolean}
 *   error    {string|null}
 */
export default function ProductForm({ open, onClose, onSubmit, loading, error }) {
  const [nameEn, setNameEn] = useState('');
  const [nameUr, setNameUr] = useState('');
  const [price,  setPrice]  = useState('');
  const [unit,   setUnit]   = useState('per 40 kg');
  const nameRef = useRef(null);

  // Auto-focus name input when form opens
  useEffect(() => {
    if (open && nameRef.current) nameRef.current.focus();
    if (!open) { setNameEn(''); setNameUr(''); setPrice(''); setUnit('per 40 kg'); }
  }, [open]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const parsedPrice = parseInt(price, 10);
    if (!nameEn.trim()) return;
    if (!parsedPrice || parsedPrice < 1) return;
    onSubmit({
      name_en:    nameEn.trim(),
      name_ur:    nameUr.trim(),
      price:      parsedPrice,
      unit:       unit.trim() || 'per 40 kg',
    });
  }

  return (
    <div className="bg-card border-[1.5px] border-gold rounded-[11px] p-[14px] mb-[12px]">

      {/* Form header */}
      <div className="flex items-center justify-between mb-[12px]">
        <span className="text-[13px] font-bold text-green">New Product</span>
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="w-[26px] h-[26px] bg-bg rounded-[6px] text-muted
                     flex items-center justify-center hover:bg-border transition-colors"
          aria-label="Close form"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Error */}
      {error && (
        <p className="text-[12px] text-danger bg-[#fee2e2] rounded-[6px] px-[10px] py-[7px] mb-[10px]">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-[10px]">

          {/* EN name — full width */}
          <div className="col-span-2 flex flex-col gap-[4px]">
            <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
              English Name
            </label>
            <input
              ref={nameRef}
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. Masoor Crimson"
              autoComplete="off"
              disabled={loading}
              required
              className="border border-border rounded-[7px] px-[10px] py-[9px]
                         text-[13px] text-text font-[inherit] outline-none
                         focus:border-green transition-colors disabled:opacity-50 w-full"
            />
          </div>

          {/* UR name — full width */}
          <div className="col-span-2 flex flex-col gap-[4px]">
            <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
              Urdu Name
            </label>
            <input
              type="text"
              dir="rtl"
              value={nameUr}
              onChange={(e) => setNameUr(e.target.value)}
              placeholder="مثال: مسور کرمسن"
              autoComplete="off"
              disabled={loading}
              className="font-ur border border-border rounded-[7px] px-[10px] py-[9px]
                         text-[15px] text-text outline-none text-right leading-[1.6]
                         focus:border-green transition-colors disabled:opacity-50 w-full"
            />
          </div>

          {/* Price */}
          <div className="flex flex-col gap-[4px]">
            <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
              Price (Rs)
            </label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="11800"
              min="0"
              disabled={loading}
              required
              className="border border-border rounded-[7px] px-[10px] py-[9px]
                         text-[13px] text-text font-[inherit] outline-none
                         focus:border-green transition-colors disabled:opacity-50 w-full"
            />
          </div>

          {/* Unit */}
          <div className="flex flex-col gap-[4px]">
            <label className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
              Unit
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              disabled={loading}
              className="border border-border rounded-[7px] px-[10px] py-[9px]
                         text-[13px] text-text font-[inherit] outline-none bg-white
                         focus:border-green transition-colors disabled:opacity-50 w-full"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-[8px] mt-[12px]">
          <button
            type="submit"
            disabled={loading || !nameEn.trim() || !price}
            className="flex-1 bg-green hover:bg-green-dark text-white font-bold
                       text-[13px] rounded-[7px] py-[10px]
                       transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Adding…' : 'Add Product'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="bg-bg text-muted text-[13px] font-semibold
                       rounded-[7px] px-[14px] py-[10px]
                       hover:bg-border transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <line x1="18" y1="6"  x2="6"  y2="18" />
      <line x1="6"  y1="6"  x2="18" y2="18" />
    </svg>
  );
}
