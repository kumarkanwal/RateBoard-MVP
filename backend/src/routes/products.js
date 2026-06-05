const { Router }     = require('express');
const requireAdmin   = require('../middleware/auth');
const {
  getProducts,
  updateProduct,
  createProduct,
  deleteProduct,
} = require('../controllers/productsController');

const router = Router();

// Public
router.get('/:brokerId', getProducts);

// Admin-protected
router.post('/',      requireAdmin, createProduct);
router.put('/:id',    requireAdmin, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

module.exports = router;
