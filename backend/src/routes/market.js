const { Router }         = require('express');
const requireAdmin       = require('../middleware/auth');
const { getMarketStatus,
        updateMarketStatus } = require('../controllers/marketController');

const router = Router();

// Public
router.get('/:brokerId', getMarketStatus);

// Admin-protected
router.put('/:brokerId', requireAdmin, updateMarketStatus);

module.exports = router;
