const supabase = require('../config/db');

/**
 * All database queries for the products table.
 * Uses Supabase client — never raw SQL in application code.
 */

/**
 * Get all active products for a broker, ordered by sort_order.
 *
 * @param {string} brokerId – UUID
 * @returns {Promise<object[]>}
 */
async function findByBroker(brokerId) {
  const { data, error } = await supabase
    .from('products')
    .select('id, broker_id, name_en, name_ur, price, unit, sort_order, is_active, updated_at')
    .eq('broker_id', brokerId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * Get a single product by ID.
 *
 * @param {string} id – UUID
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const { data, error } = await supabase
    .from('products')
    .select('id, broker_id, name_en, name_ur, price, unit, sort_order, is_active, updated_at')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

/**
 * Update a product's price.
 * price_history is written automatically by the DB trigger.
 *
 * @param {string} id    – product UUID
 * @param {number} price – new price in PKR
 * @returns {Promise<object>}
 */
async function updatePrice(id, price) {
  const { data, error } = await supabase
    .from('products')
    .update({ price })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Create a new product.
 *
 * @param {object} fields – { broker_id, name_en, name_ur, price, unit, sort_order }
 * @returns {Promise<object>}
 */
async function create(fields) {
  const { data, error } = await supabase
    .from('products')
    .insert(fields)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Soft-delete a product (set is_active = false).
 *
 * @param {string} id – UUID
 * @returns {Promise<object>}
 */
async function deactivate(id) {
  const { data, error } = await supabase
    .from('products')
    .update({ is_active: false })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update multiple fields on a product (name, unit, sort_order, is_active).
 *
 * @param {string} id
 * @param {object} fields
 * @returns {Promise<object>}
 */
async function update(id, fields) {
  const allowed = ['name_en', 'name_ur', 'price', 'unit', 'sort_order', 'is_active'];
  const patch   = Object.fromEntries(
    Object.entries(fields).filter(([k]) => allowed.includes(k))
  );

  const { data, error } = await supabase
    .from('products')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

module.exports = { findByBroker, findById, updatePrice, create, deactivate, update };
