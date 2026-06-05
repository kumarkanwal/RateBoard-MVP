const brokerModel = require('../models/brokerModel');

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
    const { id }                           = req.params;
    const { phone, whatsapp, email, address, address_ur } = req.body;

    const updated = await brokerModel.updateSettings(id, {
      phone,
      whatsapp,
      email,
      address,
      address_ur,
    });

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBrokerBySlug, updateBrokerSettings };
