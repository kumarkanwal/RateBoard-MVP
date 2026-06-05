'use client';

import { useState, useEffect } from 'react';

import {
  SAMPLE_PRODUCTS,
  SAMPLE_MARKET_STATUS,
  VIEW_MODES,
  UI,
} from '@/data/config';

import Header           from '@/components/shared/Header';
import Footer           from '@/components/shared/Footer';
import MarketStatusBar  from '@/components/client/MarketStatusBar';
import ViewToggle       from '@/components/client/ViewToggle';
import ProductRow       from '@/components/client/ProductRow';
import ProductCard      from '@/components/client/ProductCard';

/**
 * Main client rate board component.
 * Renders the full public rate board for a given broker slug.
 *
 * Phase 2: data is static from config.js.
 * Phase 3: will fetch from API using the slug prop.
 *
 * Props:
 *   slug {string} – broker slug from the URL (e.g. "jb-brokers")
 */
export default function RateBoard({ slug }) {
  // ── View mode (list | card) persisted in localStorage ─────
  const [view, setView] = useState(VIEW_MODES.default);

  // Rehydrate from localStorage on first render
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODES.storageKey);
      if (saved === VIEW_MODES.list || saved === VIEW_MODES.card) {
        setView(saved);
      }
    } catch {
      // localStorage unavailable (private mode etc.) — use default
    }
  }, []);

  function handleViewChange(newView) {
    setView(newView);
    try {
      localStorage.setItem(VIEW_MODES.storageKey, newView);
    } catch {
      // ignore
    }
  }

  // ── Data (Phase 2: static) ────────────────────────────────
  const products     = SAMPLE_PRODUCTS.filter((p) => p.isActive);
  const marketStatus = SAMPLE_MARKET_STATUS;

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-green">
      {/* Centred content column */}
      <div
        className="w-full mx-auto flex flex-col flex-1
                   max-w-[480px] sm:max-w-[540px] md:max-w-[640px]
                   bg-bg shadow-lg"
      >
        {/* Header */}
        <Header showPhone />

        {/* Gold caution stripe — matches admin design */}
        <div
          className="h-[7px] w-full flex-shrink-0"
          style={{
            background:
              'repeating-linear-gradient(-45deg,#f3a712 0px,#f3a712 8px,#111 8px,#111 16px)',
          }}
          aria-hidden="true"
        />

        {/* Market status bar */}
        <MarketStatusBar
          isOpen={marketStatus.isOpen}
          message={marketStatus.message}
          messageUr={marketStatus.messageUr}
        />

        {/* Board body */}
        <main className="flex-1 px-[14px] pt-[12px] pb-[28px] flex flex-col gap-[12px]">

          {/* View toggle row */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-[15px] font-bold text-green">Live Rates</h1>
              <p className="text-[11px] text-muted mt-[1px]">
                {products.length} product{products.length !== 1 ? 's' : ''}
              </p>
            </div>
            <ViewToggle view={view} onChange={handleViewChange} />
          </div>

          {/* Product list or card grid */}
          {products.length === 0 ? (
            <EmptyState />
          ) : view === VIEW_MODES.list ? (
            <ListView products={products} />
          ) : (
            <CardGrid products={products} />
          )}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}

// ── Sub-views ─────────────────────────────────────────────────

function ListView({ products }) {
  return (
    <div className="flex flex-col gap-[7px]">
      {products.map((product) => (
        <ProductRow key={product.id} product={product} />
      ))}
    </div>
  );
}

function CardGrid({ products }) {
  return (
    <div className="grid grid-cols-2 gap-[7px]">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-[36px] px-4 text-center">
      <div className="text-[38px] mb-[8px]" aria-hidden="true">📋</div>
      <p className="text-[14px] text-muted">{UI.emptyProducts}</p>
      <p className="font-ur text-[13px] text-muted mt-[4px]">{UI.emptyProductsUr}</p>
    </div>
  );
}
