const marketModel = require('../models/marketModel');
const { emitToBroker } = require('../socket/emit');
const { EVENTS } = require('../socket/events');

// Default status returned when no DB row exists yet
const DEFAULT_STATUS = {
  is_open:    true,
  message:    'Market is open. Rates updated daily.',
  message_ur: 'مارکیٹ کھلی ہے۔ ریٹ روزانہ اپ ڈیٹ ہوتے ہیں۔',
};

/**
 * GET /api/market-status/:brokerId
 * Returns current market open/closed status for a broker.
 */
async function getMarketStatus(req, res, next) {
  try {
    const { brokerId } = req.params;

    if (!brokerId) {
      return res.status(400).json({ error: 'brokerId is required.' });
    }

    const status = await marketModel.findByBroker(brokerId);

    // No row yet — broker hasn't configured status; return safe default
    res.json({ data: status ?? { broker_id: brokerId, ...DEFAULT_STATUS } });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/market-status/:brokerId
 * Set market open/closed and update the status message.
 * Protected by requireAdmin middleware.
 */
async function updateMarketStatus(req, res, next) {
  try {
    const { brokerId }              = req.params;
    const { is_open, message, message_ur } = req.body;

    if (is_open === undefined) {
      return res.status(400).json({ error: 'is_open (boolean) is required.' });
    }

    const updated = await marketModel.upsert(brokerId, {
      is_open:    Boolean(is_open),
      message:    message    || DEFAULT_STATUS.message,
      message_ur: message_ur || DEFAULT_STATUS.message_ur,
    });

    // Realtime: client status strip updates instantly. Full row keeps the
    // payload shape identical to GET /api/market-status.
    emitToBroker(req, brokerId, EVENTS.MARKET_STATUS, updated);

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMarketStatus, updateMarketStatus };
