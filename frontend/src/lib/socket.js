import { io } from 'socket.io-client';

/**
 * Singleton Socket.io client for the rate board.
 *
 * - Manual connect (autoConnect: false) so the page controls lifecycle.
 * - Built-in auto-reconnect with backoff; rooms are re-joined by the
 *   subscriber on every 'connect' (rooms are dropped on disconnect).
 */
const URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

/** Event names — must match backend/src/socket/events.js EVENTS. */
export const SOCKET_EVENTS = {
  PRODUCT_ADDED:   'product_added',
  PRODUCT_UPDATED: 'product_updated',
  PRODUCT_DELETED: 'product_deleted',
  MARKET_STATUS:   'market_status_update',
  BROKER_UPDATED:  'broker_updated',
};

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
}
