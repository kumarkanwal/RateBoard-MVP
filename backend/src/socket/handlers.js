// Socket.io event handlers — registered per connected client
// Phase 5 will add price_update and market_status_update events here

function registerSocketHandlers(io, socket) {
  socket.on('join_board', (slug) => {
    socket.join(`board:${slug}`);
  });
}

module.exports = { registerSocketHandlers };
