/**
 * Socket.io event names — single source of truth for the realtime channel.
 * Shared by every controller that emits and by the client subscriber.
 *
 * Convention:
 *   - Clients join a room named `board:<brokerId>` (see ROOM()).
 *   - Every payload is the full DB row (snake_case), identical in shape to the
 *     REST responses, so the client can apply it without remapping fields.
 */
const EVENTS = {
  PRODUCT_ADDED:   'product_added',
  PRODUCT_UPDATED: 'product_updated',
  PRODUCT_DELETED: 'product_deleted',
  MARKET_STATUS:   'market_status_update',
  BROKER_UPDATED:  'broker_updated',
};

/** Room name for a broker's board. */
const ROOM = (brokerId) => `board:${brokerId}`;

module.exports = { EVENTS, ROOM };
