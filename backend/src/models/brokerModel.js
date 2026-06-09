const supabase = require('../config/db');

/**
 * All database queries for the brokers table.
 * Uses Supabase client — never raw SQL in application code.
 */

/**
 * Find a broker by their URL slug.
 * Returns null if not found or inactive.
 *
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
async function findBySlug(slug) {
  // select('*') so newly-migrated columns (e.g. announcement fields) flow
  // through automatically. The brokers table holds no secret columns.
  const { data, error } = await supabase
    .from('brokers')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    // PGRST116 = no rows found — not an error we need to throw
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

/**
 * Update mutable broker contact fields (settings panel, Phase 4+).
 *
 * @param {string} id
 * @param {object} fields – { phone, whatsapp, email, address, address_ur }
 * @returns {Promise<object>}
 */
async function updateSettings(id, fields) {
  const allowed = [
    'phone', 'whatsapp', 'email', 'address', 'address_ur',
    'announcement', 'announcement_ur', 'announcement_active',
  ];
  const update  = Object.fromEntries(
    Object.entries(fields).filter(([k]) => allowed.includes(k))
  );

  const { data, error } = await supabase
    .from('brokers')
    .update(update)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

module.exports = { findBySlug, updateSettings };
