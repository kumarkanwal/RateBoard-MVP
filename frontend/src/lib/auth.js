/**
 * Client-side authentication helpers.
 *
 * Strategy:
 *   - Credentials stored in localStorage so they persist across tabs.
 *   - A cookie (rb_admin_token) is also set so Next.js middleware can
 *     perform server-side redirects without needing JavaScript.
 *   - The token value is just base64(user:pass) — same as Basic auth header.
 *     For MVP this is acceptable; upgrade to JWT in post-MVP.
 */

export const AUTH_COOKIE   = 'rb_admin_token';
export const AUTH_STOR_KEY = 'rb_admin_creds'; // { u, p }

/** Store credentials in localStorage and set a session cookie. */
export function saveCredentials(username, password) {
  const token = btoa(`${username}:${password}`);
  try {
    localStorage.setItem(AUTH_STOR_KEY, JSON.stringify({ u: username, p: password }));
  } catch {
    // private mode — cookie-only fallback
  }
  // Session cookie (no expiry = cleared on browser close)
  document.cookie = `${AUTH_COOKIE}=${token}; path=/; SameSite=Strict`;
}

/** Returns a Basic auth header string or null if not logged in. */
export function getAuthHeader() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STOR_KEY);
    if (!raw) return null;
    const { u, p } = JSON.parse(raw);
    return `Basic ${btoa(`${u}:${p}`)}`;
  } catch {
    return null;
  }
}

/** Returns true if credentials are stored locally. */
export function isAuthenticated() {
  return Boolean(getAuthHeader());
}

/** Remove credentials and the cookie — used on logout. */
export function clearAuth() {
  try {
    localStorage.removeItem(AUTH_STOR_KEY);
  } catch {
    // ignore
  }
  // Expire the cookie immediately
  document.cookie = `${AUTH_COOKIE}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}
