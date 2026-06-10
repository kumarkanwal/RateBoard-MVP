const { ROOM } = require('./events');

/**
 * Emit a realtime event to everyone viewing a given broker's board.
 * No-op if Socket.io isn't available or brokerId is missing, so controllers
 * never crash when realtime is disabled.
 *
 * @param {import('express').Request} req – to reach io via req.app.get('io')
 * @param {string} brokerId
 * @param {string} event   – one of EVENTS
 * @param {object} payload – full DB row (snake_case)
 */
function emitToBroker(req, brokerId, event, payload) {
  const io = req.app.get('io');
  if (!io || !brokerId) return;
  io.to(ROOM(brokerId)).emit(event, payload);
}

module.exports = { emitToBroker };
