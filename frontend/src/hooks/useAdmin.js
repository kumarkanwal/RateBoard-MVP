'use client';

import { useState, useEffect } from 'react';
import { useRouter }           from 'next/navigation';
import { BROKER }              from '@/data/config';
import { fetchBroker }         from '@/lib/api';
import { getAuthHeader, clearAuth, isAuthenticated } from '@/lib/auth';

/**
 * Admin auth + broker loading hook.
 *
 * On mount:
 *   1. Checks localStorage for credentials.
 *   2. If missing → redirects to /admin (login page).
 *   3. If present → loads broker data by slug.
 *   4. Sets isReady = true once broker is loaded.
 *
 * Returns:
 *   isReady      {boolean}       – false until auth + broker load completes
 *   broker       {object|null}   – live broker data from API
 *   authHeader   {string|null}   – Basic auth header for protected API calls
 *   logout       {function}      – clears auth and redirects to login
 */
export function useAdmin() {
  const router = useRouter();
  const [isReady,    setIsReady]    = useState(false);
  const [broker,     setBroker]     = useState(null);
  const [authHeader, setAuthHeader] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/admin');
      return;
    }

    const header = getAuthHeader();
    setAuthHeader(header);

    fetchBroker(BROKER.slug)
      .then((data) => {
        setBroker(data);
        setIsReady(true);
      })
      .catch(() => {
        // Broker fetch failed — likely bad credentials or server down
        clearAuth();
        router.replace('/admin');
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function logout() {
    clearAuth();
    router.replace('/admin');
  }

  return { isReady, broker, authHeader, logout };
}
