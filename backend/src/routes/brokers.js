const { Router }              = require('express');
const requireAdmin            = require('../middleware/auth');
const { getBrokerBySlug,
        updateBrokerSettings } = require('../controllers/brokersController');

const router = Router();

// Public
router.get('/:slug', getBrokerBySlug);

// Admin-protected
router.put('/:id/settings', requireAdmin, updateBrokerSettings);

module.exports = router;
