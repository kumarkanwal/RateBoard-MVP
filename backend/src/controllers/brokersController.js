const brokerModel = require('../models/brokerModel');
const { emitToBroker } = require('../socket/emit');
const { EVENTS } = require('../socket/events');

/**
 * GET /api/brokers/:slug
 * Returns public broker info for a given slug.
 */
async function getBrokerBySlug(req, res, next) {
  try {
    const { slug } = req.params;

    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: 'Broker slug is required.' });
    }

    const broker = await brokerModel.findBySlug(slug.toLowerCase().trim());

    if (!broker) {
      return res.status(404).json({ error: 'Broker not found.' });
    }

    res.json({ data: broker });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/brokers/:id/settings
 * Update broker contact settings.
 * Protected by requireAdmin middleware.
 */
async function updateBrokerSettings(req, res, next) {
  try {
    const { id } = req.params;

    // The model whitelists the columns it will update, so the full body can be
    // passed through — this covers contact fields and the announcement fields.
    const updated = await brokerModel.updateSettings(id, req.body);

    // Realtime: header contacts + announcement banner update on client boards.
    emitToBroker(req, id, EVENTS.BROKER_UPDATED, updated);

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBrokerBySlug, updateBrokerSettings };
