const productModel = require('../models/productModel');

/**
 * GET /api/products/:brokerId
 * Returns all active products for a broker, ordered by sort_order.
 */
async function getProducts(req, res, next) {
  try {
    const { brokerId } = req.params;

    if (!brokerId) {
      return res.status(400).json({ error: 'brokerId is required.' });
    }

    const products = await productModel.findByBroker(brokerId);
    res.json({ data: products });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/:id
 * Update a product's price (and optionally other fields).
 * Protected by requireAdmin middleware.
 * price_history row is written automatically by the DB trigger.
 */
async function updateProduct(req, res, next) {
  try {
    const { id }    = req.params;
    const { price } = req.body;

    // Validate price if provided
    if (price !== undefined) {
      const parsed = Number(price);
      if (isNaN(parsed) || parsed < 0) {
        return res.status(400).json({ error: 'Price must be a non-negative number.' });
      }
    }

    // Check product exists
    const existing = await productModel.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // Collect all updatable fields from body
    const allowedFields = ['name_en', 'name_ur', 'price', 'unit', 'sort_order', 'is_active'];
    const patch = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowedFields.includes(k))
    );

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' });
    }

    const updated = await productModel.update(id, patch);

    // Emit real-time event so connected clients update immediately (Phase 5)
    const io = req.app.get('io');
    if (io && existing.broker_id) {
      io.to(`board:${existing.broker_id}`).emit('price_update', {
        productId:  updated.id,
        brokerId:   updated.broker_id,
        price:      updated.price,
        updatedAt:  updated.updated_at,
      });
    }

    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products
 * Create a new product.
 * Protected by requireAdmin middleware.
 */
async function createProduct(req, res, next) {
  try {
    const { broker_id, name_en, name_ur, price, unit, sort_order } = req.body;

    if (!broker_id) return res.status(400).json({ error: 'broker_id is required.' });
    if (!name_en)   return res.status(400).json({ error: 'name_en is required.' });
    if (!name_ur)   return res.status(400).json({ error: 'name_ur is required.' });
    if (price == null || isNaN(Number(price))) {
      return res.status(400).json({ error: 'Valid price is required.' });
    }

    const product = await productModel.create({
      broker_id,
      name_en,
      name_ur,
      price:      Number(price),
      unit:       unit || 'per 40 kg',
      sort_order: sort_order ?? 0,
    });

    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/products/:id
 * Soft-delete a product (sets is_active = false).
 * Protected by requireAdmin middleware.
 */
async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await productModel.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const deleted = await productModel.deactivate(id);
    res.json({ data: deleted });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProducts, updateProduct, createProduct, deleteProduct };
