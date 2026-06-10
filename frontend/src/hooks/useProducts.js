'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchBroker, fetchProducts, fetchMarketStatus } from '@/lib/api';
import { getSocket, SOCKET_EVENTS } from '@/lib/socket';

/**
 * Insert or replace a product in the active list, keeping it sorted by
 * sort_order. A product that turns inactive (or is deleted) is removed.
 */
function upsertActiveProduct(list, product) {
  const without = list.filter((p) => p.id !== product.id);
  const next = product.is_active === false ? without : [...without, product];
  return next.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

/**
 * Custom hook: fetches broker info, products, and market status
 * for a given slug. Manages loading and error state.
 *
 * Returns a stable `refetch` function so Socket.io (Phase 5) can
 * trigger a data refresh when a price_update event arrives.
 *
 * @param {string} slug – broker URL slug
 * @returns {{
 *   broker:       object|null,
 *   products:     object[],
 *   marketStatus: object|null,
 *   loading:      boolean,
 *   error:        string|null,
 *   refetch:      function
 * }}
 */
export function useProducts(slug) {
  const [broker,       setBroker]       = useState(null);
  const [products,     setProducts]     = useState([]);
  const [marketStatus, setMarketStatus] = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  const load = useCallback(async () => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    try {
      // Step 1: resolve broker by slug
      const brokerData = await fetchBroker(slug);
      setBroker(brokerData);

      // Step 2: fetch products and market status in parallel
      const [productsData, statusData] = await Promise.all([
        fetchProducts(brokerData.id),
        fetchMarketStatus(brokerData.id),
      ]);

      setProducts(productsData);
      setMarketStatus(statusData);
    } catch (err) {
      setError(err.message || 'Failed to load rate board. Please try again.');
      // Reset to empty state so UI shows error, not stale data
      setProducts([]);
      setMarketStatus(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  // Fetch on mount and whenever slug changes
  useEffect(() => {
    load();
  }, [load]);

  // ── Realtime subscription (Phase 5) ───────────────────────
  // Joins the broker's room and applies live events with no refetch.
  // On reconnect, refetches to resync any events missed while offline.
  useEffect(() => {
    const brokerId = broker?.id;
    if (!brokerId) return;

    const s = getSocket();
    const join = () => s.emit('join_board', brokerId);

    const onAdded   = (p)        => setProducts((prev) => upsertActiveProduct(prev, p));
    const onUpdated = (p)        => setProducts((prev) => upsertActiveProduct(prev, p));
    const onDeleted = ({ id })   => setProducts((prev) => prev.filter((p) => p.id !== id));
    const onMarket  = (status)   => setMarketStatus(status);
    const onBroker  = (b)        => setBroker(b);

    s.on('connect', join);
    s.on(SOCKET_EVENTS.PRODUCT_ADDED,   onAdded);
    s.on(SOCKET_EVENTS.PRODUCT_UPDATED, onUpdated);
    s.on(SOCKET_EVENTS.PRODUCT_DELETED, onDeleted);
    s.on(SOCKET_EVENTS.MARKET_STATUS,   onMarket);
    s.on(SOCKET_EVENTS.BROKER_UPDATED,  onBroker);
    s.io.on('reconnect', load);          // resync after dropped connection

    if (s.connected) join();
    else s.connect();                    // 'connect' fires → join

    return () => {
      s.off('connect', join);
      s.off(SOCKET_EVENTS.PRODUCT_ADDED,   onAdded);
      s.off(SOCKET_EVENTS.PRODUCT_UPDATED, onUpdated);
      s.off(SOCKET_EVENTS.PRODUCT_DELETED, onDeleted);
      s.off(SOCKET_EVENTS.MARKET_STATUS,   onMarket);
      s.off(SOCKET_EVENTS.BROKER_UPDATED,  onBroker);
      s.io.off('reconnect', load);
    };
  }, [broker?.id, load]);

  return {
    broker,
    products,
    marketStatus,
    loading,
    error,
    refetch: load,
  };
}
