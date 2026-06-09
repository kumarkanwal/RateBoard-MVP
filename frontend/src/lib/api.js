/**
 * All frontend → backend fetch functions.
 *
 * Rules:
 *   - Never call Supabase directly from the frontend.
 *   - Every function returns { data } on success or throws an Error.
 *   - Every function has its own try/catch so callers get clean errors.
 *   - Base URL comes from NEXT_PUBLIC_BACKEND_URL env var.
 */

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3002';

// ── Internal helpers ──────────────────────────────────────────

/**
 * Shared fetch wrapper. Throws with a user-friendly message on error.
 *
 * @param {string} path   – relative path e.g. '/api/brokers/jb-brokers'
 * @param {object} [opts] – RequestInit options
 * @returns {Promise<any>} – parsed JSON body
 */
async function apiFetch(path, opts = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...opts.headers },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore parse failure — use default message
    }
    throw new Error(message);
  }

  return res.json();
}

// ── Public API ────────────────────────────────────────────────

/**
 * Fetch broker info by slug.
 *
 * @param {string} slug
 * @returns {Promise<object>} broker row
 */
export async function fetchBroker(slug) {
  const body = await apiFetch(`/api/brokers/${encodeURIComponent(slug)}`);
  return body.data;
}

/**
 * Fetch all active products for a broker.
 *
 * @param {string} brokerId – UUID
 * @returns {Promise<object[]>}
 */
export async function fetchProducts(brokerId) {
  const body = await apiFetch(`/api/products/${encodeURIComponent(brokerId)}`);
  return body.data;
}

/**
 * Fetch current market status for a broker.
 *
 * @param {string} brokerId – UUID
 * @returns {Promise<object>}
 */
export async function fetchMarketStatus(brokerId) {
  const body = await apiFetch(`/api/market-status/${encodeURIComponent(brokerId)}`);
  return body.data;
}

// ── Admin API (requires Basic auth header) ────────────────────

/**
 * Build a Basic auth header from env credentials.
 * Credentials must be set in the browser via NEXT_PUBLIC_ variables
 * only during admin sessions — never hardcoded.
 *
 * For the MVP admin panel (Phase 4) the credentials are set once
 * at login time and stored in sessionStorage.
 *
 * @param {string} username
 * @param {string} password
 * @returns {string} – "Basic <base64>"
 */
export function makeAuthHeader(username, password) {
  const encoded = btoa(`${username}:${password}`);
  return `Basic ${encoded}`;
}

/**
 * Update a product's price (and/or other fields).
 *
 * @param {string} id      – product UUID
 * @param {object} patch   – fields to update e.g. { price: 12000 }
 * @param {string} authHeader – from makeAuthHeader()
 * @returns {Promise<object>}
 */
export async function updateProduct(id, patch, authHeader) {
  const body = await apiFetch(`/api/products/${encodeURIComponent(id)}`, {
    method:  'PUT',
    headers: { Authorization: authHeader },
    body:    JSON.stringify(patch),
  });
  return body.data;
}

/**
 * Create a new product.
 *
 * @param {object} product    – { broker_id, name_en, name_ur, price, unit, sort_order }
 * @param {string} authHeader
 * @returns {Promise<object>}
 */
export async function createProduct(product, authHeader) {
  const body = await apiFetch('/api/products', {
    method:  'POST',
    headers: { Authorization: authHeader },
    body:    JSON.stringify(product),
  });
  return body.data;
}

/**
 * Soft-delete a product.
 *
 * @param {string} id
 * @param {string} authHeader
 * @returns {Promise<object>}
 */
export async function deleteProduct(id, authHeader) {
  const body = await apiFetch(`/api/products/${encodeURIComponent(id)}`, {
    method:  'DELETE',
    headers: { Authorization: authHeader },
  });
  return body.data;
}

/**
 * Update market open/closed status.
 *
 * @param {string} brokerId
 * @param {object} status   – { is_open, message, message_ur }
 * @param {string} authHeader
 * @returns {Promise<object>}
 */
export async function updateMarketStatus(brokerId, status, authHeader) {
  const body = await apiFetch(`/api/market-status/${encodeURIComponent(brokerId)}`, {
    method:  'PUT',
    headers: { Authorization: authHeader },
    body:    JSON.stringify(status),
  });
  return body.data;
}

/**
 * Update broker contact settings.
 *
 * @param {string} id
 * @param {object} settings – { phone, whatsapp, email, address, address_ur }
 * @param {string} authHeader
 * @returns {Promise<object>}
 */
export async function updateBrokerSettings(id, settings, authHeader) {
  const body = await apiFetch(`/api/brokers/${encodeURIComponent(id)}/settings`, {
    method:  'PUT',
    headers: { Authorization: authHeader },
    body:    JSON.stringify(settings),
  });
  return body.data;
}

/**
 * Authenticate admin credentials.
 * Returns { success: true } or throws on bad credentials.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Promise<{ success: boolean }>}
 */
export async function login(username, password) {
  const body = await apiFetch('/api/auth/login', {
    method: 'POST',
    body:   JSON.stringify({ username, password }),
  });
  return body;
}
