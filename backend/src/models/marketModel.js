const supabase = require('../config/db');

/**
 * All database queries for the market_status table.
 * Uses Supabase client — never raw SQL in application code.
 */

/**
 * Get market status for a broker.
 * Returns null if no row exists yet (market is treated as open by default).
 *
 * @param {string} brokerId – UUID
 * @returns {Promise<object|null>}
 */
async function findByBroker(brokerId) {
  const { data, error } = await supabase
    .from('market_status')
    .select('id, broker_id, is_open, message, message_ur, updated_at')
    .eq('broker_id', brokerId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

/**
 * Upsert market status for a broker.
 * Creates the row on first call; updates it on subsequent calls.
 *
 * @param {string} brokerId
 * @param {object} fields – { is_open, message, message_ur }
 * @returns {Promise<object>}
 */
async function upsert(brokerId, fields) {
  const { data, error } = await supabase
    .from('market_status')
    .upsert(
      { broker_id: brokerId, ...fields },
      { onConflict: 'broker_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

module.exports = { findByBroker, upsert };
