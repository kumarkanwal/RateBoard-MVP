'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchBroker, fetchProducts, fetchMarketStatus } from '@/lib/api';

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

  return {
    broker,
    products,
    marketStatus,
    loading,
    error,
    refetch: load,
  };
}
