'use client';

import { useState, useEffect } from 'react';

import { VIEW_MODES, UI }  from '@/data/config';
import { useProducts }     from '@/hooks/useProducts';

import Header           from '@/components/shared/Header';
import Footer           from '@/components/shared/Footer';
import MarketStatusBar  from '@/components/client/MarketStatusBar';
import AnnouncementBar  from '@/components/client/AnnouncementBar';
import OfflineBanner    from '@/components/client/OfflineBanner';
import ViewToggle       from '@/components/client/ViewToggle';
import ProductRow       from '@/components/client/ProductRow';
import ProductCard      from '@/components/client/ProductCard';

/**
 * Main client rate board component.
 * Renders the full public rate board for a given broker slug.
 *
 * Data flow:
 *   slug → useProducts hook → Express API → Supabase
 *
 * Props:
 *   slug {string} – broker slug from the URL (e.g. "jb-brokers")
 */
export default function RateBoard({ slug }) {
  // ── View mode persisted in localStorage ───────────────────
  const [view, setView] = useState(VIEW_MODES.default);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODES.storageKey);
      if (saved === VIEW_MODES.list || saved === VIEW_MODES.card) {
        setView(saved);
      }
    } catch {
      // localStorage unavailable — use default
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

  // ── Live data from API ────────────────────────────────────
  const { broker, products, marketStatus, loading, error } = useProducts(slug);

  // ── Normalise market status for MarketStatusBar ───────────
  // Falls back to "open" defaults so the UI never crashes on missing data.
  const status = {
    isOpen:    marketStatus?.is_open    ?? true,
    message:   marketStatus?.message    ?? 'Market is open. Rates updated daily.',
    messageUr: marketStatus?.message_ur ?? 'مارکیٹ کھلی ہے۔',
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-green">
      <div
        className="w-full mx-auto flex flex-col flex-1
                   max-w-[480px] sm:max-w-[540px] md:max-w-[640px]
                   bg-bg shadow-lg"
      >
        {/* Header with contact pills */}
        <Header showContacts broker={broker} />

        {/* "Today's wholesale rates" status strip */}
        <MarketStatusBar
          isOpen={status.isOpen}
          message={status.message}
          messageUr={status.messageUr}
        />

        {/* Gold truck-art chevron stripe */}
        <div
          className="h-[12px] w-full flex-shrink-0"
          style={{
            background:
              'repeating-linear-gradient(135deg,#f3a712 0px,#f3a712 14px,#0a3b24 14px,#0a3b24 28px)',
          }}
          aria-hidden="true"
        />

        {/* Board body */}
        <main className="flex-1 px-[14px] pt-[12px] pb-[28px] flex flex-col gap-[12px]">

          {/* View toggle row */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-[15px] font-bold text-green">{UI.todaysRatesTitle}</h1>
              <p className="text-[11px] text-muted mt-[1px]">
                {loading
                  ? 'Loading…'
                  : `${products.length} ${products.length === 1 ? UI.commodity : UI.commodities}`}
              </p>
            </div>
            <ViewToggle view={view} onChange={handleViewChange} />
          </div>

          {/* Loading skeleton */}
          {loading && <LoadingSkeleton />}

          {/* Error state */}
          {!loading && error && <ErrorState message={error} />}

          {/* Empty state */}
          {!loading && !error && products.length === 0 && <EmptyState />}

          {/* Product list or card grid */}
          {!loading && !error && products.length > 0 && (
            view === VIEW_MODES.list
              ? <ListView  products={products} />
              : <CardGrid  products={products} />
          )}

          {/* Broker announcement banner */}
          {!loading && !error && <AnnouncementBar broker={broker} />}
        </main>

        {/* Footer */}
        <Footer broker={broker} />
      </div>

      {/* Connection-lost banner (auto-hides on reconnect) */}
      <OfflineBanner />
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

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-[7px]" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-[11px] px-[13px] py-[11px]
                     flex items-center gap-[10px] animate-pulse"
        >
          <div className="flex-1 space-y-[6px]">
            <div className="h-[14px] bg-border rounded w-3/5" />
            <div className="h-[11px] bg-border rounded w-2/5" />
          </div>
          <div className="text-right space-y-[4px]">
            <div className="h-[14px] bg-border rounded w-[70px]" />
            <div className="h-[10px] bg-border rounded w-[50px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-[36px] px-4 text-center"
    >
      <div className="text-[38px] mb-[8px]" aria-hidden="true">⚠️</div>
      <p className="text-[14px] text-danger font-semibold">Something went wrong</p>
      <p className="text-[12px] text-muted mt-[4px]">{message}</p>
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
