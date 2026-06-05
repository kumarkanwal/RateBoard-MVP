/**
 * Shared utility helpers — pure functions, no side-effects.
 * Keep this file focused: formatting, URL builders, date helpers only.
 */

/**
 * Format a PKR price with thousands separator.
 * e.g. 11800 → "11,800"
 */
export function formatPrice(amount) {
  if (amount == null || isNaN(amount)) return '—';
  return Number(amount).toLocaleString('en-PK');
}

/**
 * Format an ISO date string as a relative "X min ago" label.
 * Falls back to absolute time if the date is old or invalid.
 */
export function formatRelativeTime(isoString) {
  try {
    const date  = new Date(isoString);
    const now   = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1)   return 'just now';
    if (diffMin < 60)  return `${diffMin} min ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24)   return `${diffHr}h ago`;

    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7)   return `${diffDay}d ago`;

    return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

/**
 * Build a WhatsApp click-to-chat URL.
 *
 * @param {string} number      – international format without + (e.g. '923053505722')
 * @param {string} productName – EN product name to include in message
 * @param {string} baseMessage – base message from config
 * @returns {string} full wa.me URL
 */
export function buildWhatsAppUrl(number, productName, baseMessage) {
  const message = productName
    ? `${baseMessage} (${productName})`
    : baseMessage;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Clamp a value between min and max.
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
