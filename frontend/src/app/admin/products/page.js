'use client';

import { useState, useEffect, useCallback } from 'react';
import Link               from 'next/link';
import { usePathname }    from 'next/navigation';

import { useAdmin }       from '@/hooks/useAdmin';
import { VIEW_MODES, FOOTER, BROKER } from '@/data/config';
import { formatPrice }    from '@/lib/utils';
import {
  fetchProducts,
  fetchMarketStatus,
  updateProduct,
  createProduct,
  deleteProduct as apiDeleteProduct,
  updateMarketStatus,
  updateBrokerSettings,
} from '@/lib/api';

import Header           from '@/components/shared/Header';
import Footer           from '@/components/shared/Footer';
import MarketToggle     from '@/components/admin/MarketToggle';
import AnnouncementForm from '@/components/admin/AnnouncementForm';
import ProductForm      from '@/components/admin/ProductForm';
import ProductList      from '@/components/admin/ProductList';

/**
 * Admin products page — /admin/products
 * Matches /design/admin-products.html exactly.
 */
export default function AdminProductsPage() {
  const { isReady, broker, authHeader, logout } = useAdmin();

  // ── Product state ──────────────────────────────────────────
  const [products,     setProducts]     = useState([]);
  const [marketStatus, setMarketStatus] = useState(null);
  const [loadingData,  setLoadingData]  = useState(true);
  const [dataError,    setDataError]    = useState(null);
  const [busyIds,      setBusyIds]      = useState(new Set());

  // ── Add form ───────────────────────────────────────────────
  const [showForm,   setShowForm]   = useState(false);
  const [formError,  setFormError]  = useState(null);
  const [formBusy,   setFormBusy]   = useState(false);

  // ── Market toggle busy ─────────────────────────────────────
  const [marketBusy, setMarketBusy] = useState(false);

  // ── Announcement busy ──────────────────────────────────────
  const [announceBusy, setAnnounceBusy] = useState(false);

  // ── Client view preference ─────────────────────────────────
  const [viewPref, setViewPref] = useState(VIEW_MODES.default);

  // ── Toast ──────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  // ── Load data ──────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!broker) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [prods, status] = await Promise.all([
        fetchProducts(broker.id),
        fetchMarketStatus(broker.id),
      ]);
      setProducts(prods);
      setMarketStatus(status);
    } catch (err) {
      setDataError(err.message || 'Failed to load products.');
    } finally {
      setLoadingData(false);
    }
  }, [broker]);

  useEffect(() => { loadData(); }, [loadData]);

  // Load client view preference from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODES.storageKey);
      if (saved === VIEW_MODES.list || saved === VIEW_MODES.card) setViewPref(saved);
    } catch { /* ignore */ }
  }, []);

  // ── Helpers ────────────────────────────────────────────────
  function setBusy(id, busy) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      busy ? next.add(id) : next.delete(id);
      return next;
    });
  }

  // ── Actions ────────────────────────────────────────────────
  async function handleAddProduct(fields) {
    if (!broker) return;
    setFormBusy(true);
    setFormError(null);
    try {
      const created = await createProduct({ ...fields, broker_id: broker.id }, authHeader);
      setProducts((prev) => [...prev, created]);
      setShowForm(false);
      showToast(`✓ ${created.name_en} added`);
    } catch (err) {
      setFormError(err.message || 'Failed to add product.');
    } finally {
      setFormBusy(false);
    }
  }

  async function handleToggleActive(product) {
    setBusy(product.id, true);
    try {
      const updated = await updateProduct(
        product.id,
        { is_active: !product.is_active },
        authHeader
      );
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showToast(updated.is_active ? `✓ ${updated.name_en} – active` : `${updated.name_en} – inactive`);
    } catch (err) {
      showToast(`⚠ ${err.message}`);
    } finally {
      setBusy(product.id, false);
    }
  }

  async function handleDelete(product) {
    if (!confirm(`Delete "${product.name_en}"? This cannot be undone.`)) return;
    setBusy(product.id, true);
    try {
      await apiDeleteProduct(product.id, authHeader);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast(`Deleted: ${product.name_en}`);
    } catch (err) {
      showToast(`⚠ ${err.message}`);
    } finally {
      setBusy(product.id, false);
    }
  }

  async function handleUpdatePrice(product, newPrice) {
    setBusy(product.id, true);
    try {
      const updated = await updateProduct(product.id, { price: newPrice }, authHeader);
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showToast(`✓ ${updated.name_en} → Rs ${formatPrice(updated.price)}`);
    } catch (err) {
      showToast(`⚠ ${err.message}`);
    } finally {
      setBusy(product.id, false);
    }
  }

  async function handleReorder(reordered) {
    setProducts(reordered); // optimistic
    const originals = new Map(products.map((p) => [p.id, p.sort_order]));
    const changed   = reordered.filter((p) => p.sort_order !== originals.get(p.id));
    await Promise.allSettled(
      changed.map((p) => updateProduct(p.id, { sort_order: p.sort_order }, authHeader))
    );
  }

  async function handleMarketToggle(isOpen, message, messageUr) {
    if (!broker) return;
    setMarketBusy(true);
    try {
      const updated = await updateMarketStatus(
        broker.id,
        { is_open: isOpen, message, message_ur: messageUr },
        authHeader
      );
      setMarketStatus(updated);
      showToast(isOpen ? '✓ Market opened' : '✓ Market closed');
    } catch (err) {
      showToast(`⚠ ${err.message}`);
    } finally {
      setMarketBusy(false);
    }
  }

  async function handleSaveAnnouncement(fields) {
    if (!broker) return;
    setAnnounceBusy(true);
    try {
      await updateBrokerSettings(broker.id, fields, authHeader);
      showToast(fields.announcement_active ? '✓ Announcement visible' : '✓ Announcement hidden');
    } catch (err) {
      showToast(`⚠ ${err.message}`);
    } finally {
      setAnnounceBusy(false);
    }
  }

  function handleViewPref(pref) {
    setViewPref(pref);
    try { localStorage.setItem(VIEW_MODES.storageKey, pref); } catch { /* ignore */ }
    showToast(pref === VIEW_MODES.card ? '✓ Client view → Card Grid' : '✓ Client view → List View');
  }

  // ── Loading guard ──────────────────────────────────────────
  if (!isReady) {
    return (
      <div className="min-h-screen bg-green flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  const activeCount = products.filter((p) => p.is_active).length;

  return (
    <div className="flex flex-col min-h-screen bg-green">
      <div className="w-full mx-auto flex flex-col flex-1
                      max-w-[480px] sm:max-w-[540px] md:max-w-[640px]
                      bg-bg shadow-lg">

        {/* ── Header ── */}
        <AdminHeader broker={broker} onLogout={logout} />

        {/* ── Caution stripe ── */}
        <div className="h-[7px] w-full flex-shrink-0"
             style={{ background: 'repeating-linear-gradient(-45deg,#f3a712 0px,#f3a712 8px,#111 8px,#111 16px)' }}
             aria-hidden="true" />

        {/* ── Nav tabs ── */}
        <AdminNav active="products" />

        {/* ── Body ── */}
        <main className="flex-1 px-[14px] pt-[14px] pb-[28px] flex flex-col gap-0">

          {/* Market status toggle */}
          <MarketToggle
            isOpen={marketStatus?.is_open    ?? true}
            message={marketStatus?.message    ?? ''}
            messageUr={marketStatus?.message_ur ?? ''}
            onToggle={handleMarketToggle}
            loading={marketBusy}
          />

          {/* Announcement banner editor */}
          <AnnouncementForm
            broker={broker}
            onSave={handleSaveAnnouncement}
            loading={announceBusy}
          />

          {/* Client view preference */}
          <div className="bg-card border border-border rounded-[11px] p-[13px] mb-[12px]">
            <div className="flex items-center justify-between mb-[9px]">
              <span className="text-[12px] font-bold text-green uppercase tracking-[0.4px]">
                📱 Client View
              </span>
              <span className="text-[11px] text-muted">Controls client rate board layout</span>
            </div>
            <div className="flex bg-bg rounded-[8px] p-[3px] gap-[3px]">
              {[
                { key: VIEW_MODES.card, label: 'Card Grid', icon: <GridIcon /> },
                { key: VIEW_MODES.list, label: 'List View', icon: <ListIcon /> },
              ].map(({ key, label, icon }) => (
                <button key={key} type="button" onClick={() => handleViewPref(key)}
                        className={['flex-1 flex items-center justify-center gap-[5px]',
                                    'rounded-[6px] px-[6px] py-[8px] text-[12px] font-semibold',
                                    'transition-colors min-h-[44px]',
                                    viewPref === key ? 'bg-green text-white' : 'text-muted hover:text-green',
                                   ].join(' ')}>
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>

          {/* Products header */}
          <div className="flex items-center justify-between mb-[12px]">
            <div>
              <h2 className="text-[15px] font-bold text-green">Products</h2>
              {!loadingData && (
                <p className="text-[12px] text-muted mt-[1px]">
                  {activeCount} active · {products.length} total
                </p>
              )}
            </div>
            <button
              onClick={() => { setShowForm((v) => !v); setFormError(null); }}
              className="flex items-center gap-[5px] bg-gold hover:bg-gold-dark
                         text-green-dark font-bold text-[13px]
                         rounded-[8px] px-[13px] py-[9px]
                         transition-colors whitespace-nowrap min-h-[44px]"
            >
              <PlusIcon />
              Add Product
            </button>
          </div>

          {/* Inline add form */}
          <ProductForm
            open={showForm}
            onClose={() => { setShowForm(false); setFormError(null); }}
            onSubmit={handleAddProduct}
            loading={formBusy}
            error={formError}
          />

          {/* Loading */}
          {loadingData && (
            <div className="flex flex-col gap-[7px]">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-[11px]
                                        px-[13px] py-[11px] h-[54px] animate-pulse" />
              ))}
            </div>
          )}

          {/* Error */}
          {!loadingData && dataError && (
            <div role="alert"
                 className="bg-[#fee2e2] text-danger rounded-[10px] p-[14px] text-[13px]">
              {dataError}
            </div>
          )}

          {/* Product list */}
          {!loadingData && !dataError && (
            <ProductList
              products={products}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
              onUpdatePrice={handleUpdatePrice}
              onReorder={handleReorder}
              busyIds={busyIds}
            />
          )}
        </main>

        <Footer />
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-[22px] left-1/2 -translate-x-1/2
                        bg-green-dark text-white text-[13px] font-semibold
                        px-[20px] py-[10px] rounded-[30px] z-50
                        shadow-lg whitespace-nowrap pointer-events-none
                        animate-[fadeUp_0.3s_ease]">
          {toast}
        </div>
      )}
    </div>
  );
}

// ── Shared admin chrome (header + nav) ─────────────────────────

function AdminHeader({ broker, onLogout }) {
  return (
    <header className="bg-green w-full px-4 pt-[14px] pb-[10px]">
      <div className="flex items-center justify-between">

        {/* Left: logo + name */}
        <div className="flex items-center gap-[10px]">
          <div className="w-[46px] h-[46px] rounded-[9px] flex items-center justify-center
                          flex-shrink-0 text-[19px] font-extrabold text-gold
                          bg-green-dark border border-gold/35">
            {BROKER.initials}
          </div>
          <div>
            <div className="text-white text-[20px] font-bold leading-tight">
              {broker?.name ?? BROKER.name}
            </div>
            <div className="text-white/[0.72] text-[11px] mt-[2px]">
              {BROKER.tagline}
            </div>
          </div>
        </div>

        {/* Right: bell + logout */}
        <div className="flex items-center gap-[8px]">
          {/* Notification bell — UI only */}
          <div className="relative">
            <button className="w-[36px] h-[36px] rounded-full bg-white/10
                               flex items-center justify-center text-white/80
                               hover:bg-white/20 transition-colors"
                    aria-label="Notifications (coming soon)">
              <BellIcon />
            </button>
            <span className="absolute -top-[3px] -right-[3px]
                             w-[16px] h-[16px] rounded-full bg-gold
                             text-[9px] font-bold text-green-dark
                             flex items-center justify-center">
              0
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="text-white/70 hover:text-white text-[11px] font-semibold
                       bg-white/10 hover:bg-white/20 rounded-[6px]
                       px-[8px] py-[5px] transition-colors"
            aria-label="Log out"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Admin badge */}
      <div className="inline-flex items-center gap-[5px] mt-[8px]
                      bg-gold text-green-dark text-[10px] font-bold
                      uppercase tracking-[0.6px] px-[9px] py-[3px] rounded-full">
        <LockIcon />
        Admin Panel
      </div>
    </header>
  );
}

function AdminNav({ active }) {
  const tabs = [
    { key: 'products', label: 'Products', href: '/admin/products', icon: <BoxIcon /> },
    { key: 'settings', label: 'Settings', href: '/admin/settings', icon: <GearIcon /> },
  ];
  return (
    <nav className="flex bg-white border-b border-border sticky top-0 z-10">
      {tabs.map(({ key, label, href, icon }) => (
        <Link key={key} href={href}
              className={['flex-1 flex items-center justify-center gap-[6px]',
                          'px-[8px] py-[13px] text-[13px] font-semibold',
                          'transition-colors border-b-[2.5px]',
                          active === key
                            ? 'text-green border-green'
                            : 'text-muted border-transparent hover:text-green',
                         ].join(' ')}>
          {icon}
          {label}
        </Link>
      ))}
    </nav>
  );
}

// ── Icons ─────────────────────────────────────────────────────

function BellIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function LockIcon()  { return <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function PlusIcon()  { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function BoxIcon()   { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>; }
function GearIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>; }
function GridIcon()  { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function ListIcon()  { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>; }
