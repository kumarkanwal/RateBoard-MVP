'use client';

import { useState, useRef } from 'react';
import { CURRENCY } from '@/data/config';
import { formatPrice } from '@/lib/utils';

/**
 * Admin product list with:
 *   - Drag-to-reorder (HTML5 native DnD, no extra package)
 *   - Inline price editing (click → input → Enter/blur to save)
 *   - Active/inactive toggle
 *   - Delete button
 *
 * Props:
 *   products        {object[]}
 *   onToggleActive  {function(product)}
 *   onDelete        {function(product)}
 *   onUpdatePrice   {function(product, newPrice)}
 *   onReorder       {function(reorderedProducts)}
 *   busyIds         {Set<string>}  – product IDs with pending API calls
 */
export default function ProductList({
  products,
  onToggleActive,
  onDelete,
  onUpdatePrice,
  onReorder,
  busyIds = new Set(),
}) {
  const [dragId,     setDragId]     = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const [editId,     setEditId]     = useState(null);   // inline price edit
  const [editValue,  setEditValue]  = useState('');
  const editRef = useRef(null);

  // ── Drag handlers ─────────────────────────────────────────
  function handleDragStart(e, product) {
    setDragId(product.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', product.id);
  }

  function handleDragOver(e, product) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (product.id !== dragId) setDragOverId(product.id);
  }

  function handleDrop(e, dropProduct) {
    e.preventDefault();
    if (!dragId || dragId === dropProduct.id) {
      setDragId(null);
      setDragOverId(null);
      return;
    }

    const fromIndex = products.findIndex((p) => p.id === dragId);
    const toIndex   = products.findIndex((p) => p.id === dropProduct.id);

    const reordered = [...products];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    // Assign new sequential sort_orders
    const withOrder = reordered.map((p, i) => ({ ...p, sort_order: i + 1 }));

    setDragId(null);
    setDragOverId(null);
    onReorder(withOrder);
  }

  function handleDragEnd() {
    setDragId(null);
    setDragOverId(null);
  }

  // ── Inline price edit ──────────────────────────────────────
  function startEdit(product) {
    setEditId(product.id);
    setEditValue(String(product.price));
    setTimeout(() => editRef.current?.select(), 0);
  }

  function commitEdit(product) {
    const parsed = parseInt(editValue, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed !== product.price) {
      onUpdatePrice(product, parsed);
    }
    setEditId(null);
  }

  function handleEditKey(e, product) {
    if (e.key === 'Enter')  commitEdit(product);
    if (e.key === 'Escape') setEditId(null);
  }

  // ── Empty state ────────────────────────────────────────────
  if (!products.length) {
    return (
      <div className="flex flex-col items-center py-[36px] text-center text-muted">
        <span className="text-[38px] mb-[8px]">📦</span>
        <p className="text-[14px]">No products yet — add one above.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[7px]">
      {products.map((product) => {
        const isBusy    = busyIds.has(product.id);
        const isDragged = dragId === product.id;
        const isOver    = dragOverId === product.id;

        return (
          <div
            key={product.id}
            draggable
            onDragStart={(e) => handleDragStart(e, product)}
            onDragOver={(e)  => handleDragOver(e, product)}
            onDrop={(e)      => handleDrop(e, product)}
            onDragEnd={handleDragEnd}
            className={[
              'bg-card border border-border rounded-[11px] px-[13px] py-[11px]',
              'flex items-center gap-[10px] transition-all',
              !product.is_active ? 'opacity-50' : '',
              isDragged          ? 'opacity-40 scale-[0.98]' : '',
              isOver             ? 'border-gold bg-gold/5' : '',
              isBusy             ? 'animate-pulse' : '',
            ].join(' ')}
          >
            {/* Drag handle */}
            <div className="cursor-grab text-muted select-none flex-shrink-0 px-[2px]"
                 title="Drag to reorder">
              <DragIcon />
            </div>

            {/* Names */}
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold text-text truncate">
                {product.name_en}
              </p>
              {product.name_ur && (
                <p className="font-ur text-[12.5px] text-muted leading-[1.6] text-right mt-[1px]">
                  {product.name_ur}
                </p>
              )}
            </div>

            {/* Price — clickable to inline-edit */}
            <div className="text-right flex-shrink-0">
              {editId === product.id ? (
                <input
                  ref={editRef}
                  type="number"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={() => commitEdit(product)}
                  onKeyDown={(e) => handleEditKey(e, product)}
                  className="w-[80px] border border-green rounded-[6px] px-[6px] py-[3px]
                             text-[13px] font-bold text-green text-right outline-none"
                  min="0"
                />
              ) : (
                <button
                  onClick={() => startEdit(product)}
                  title="Click to edit price"
                  className="text-[14px] font-bold text-green text-right whitespace-nowrap
                             hover:text-green-mid underline decoration-dashed decoration-green/40
                             transition-colors"
                >
                  {CURRENCY.symbol} {formatPrice(product.price)}
                </button>
              )}
              <p className="text-[10.5px] text-muted mt-[1px]">{product.unit}</p>
            </div>

            {/* Active toggle */}
            <label
              className="relative inline-block w-[38px] h-[22px] cursor-pointer flex-shrink-0"
              title={product.is_active ? 'Active — click to deactivate' : 'Inactive — click to activate'}
            >
              <input
                type="checkbox"
                checked={!!product.is_active}
                onChange={() => onToggleActive(product)}
                disabled={isBusy}
                className="peer sr-only"
              />
              <div className="absolute inset-0 rounded-full transition-colors
                              bg-[#c9d0cb] peer-checked:bg-[#22c55e]
                              peer-disabled:opacity-50" />
              <div className="absolute top-[3px] left-[3px] w-[16px] h-[16px]
                              bg-white rounded-full shadow-sm transition-transform
                              peer-checked:translate-x-[16px]" />
            </label>

            {/* Delete */}
            <button
              onClick={() => onDelete(product)}
              disabled={isBusy}
              title={`Delete ${product.name_en}`}
              className="w-[30px] h-[30px] rounded-[7px]
                         bg-[#fee2e2] text-danger flex-shrink-0
                         flex items-center justify-center
                         hover:bg-[#fca5a5] transition-colors
                         disabled:opacity-50 disabled:cursor-not-allowed
                         min-w-[44px] min-h-[44px]"
            >
              <TrashIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────

function DragIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <line x1="4" y1="8"  x2="20" y2="8"  />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="16" x2="20" y2="16" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
