require('dotenv').config();

const express = require('express');
const http    = require('http');
const cors    = require('cors');
const { Server } = require('socket.io');

const { validateEnv }  = require('./config/env');
const errorHandler     = require('./middleware/errorHandler');

validateEnv();

const app        = express();
const httpServer = http.createServer(app);

// Allow no-origin (curl / server-to-server), any localhost (dev), and the
// deployed frontend (FRONTEND_URL, set on Railway for the Vercel domain).
const FRONTEND_URL = process.env.FRONTEND_URL;
function isAllowedOrigin(origin, callback) {
  if (!origin || origin.startsWith('http://localhost') || origin === FRONTEND_URL) {
    return callback(null, true);
  }
  return callback(new Error('Not allowed by CORS'));
}

const io = new Server(httpServer, {
  cors: {
    origin: isAllowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// ── Global middleware ────────────────────────────────────────
app.use(cors({ origin: isAllowedOrigin, credentials: true }));
app.use(express.json());

// Make io available to all controllers via req.app.get('io')
app.set('io', io);

// ── Routes ───────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/brokers',       require('./routes/brokers'));
app.use('/api/products',      require('./routes/products'));
app.use('/api/market-status', require('./routes/market'));

// ── Socket.io ────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[socket] connected:    ${socket.id}`);

  // Client joins a board room identified by broker slug
  socket.on('join_board', (slug) => {
    socket.join(`board:${slug}`);
    console.log(`[socket] ${socket.id} → board:${slug}`);
  });

  socket.on('disconnect', () => {
    console.log(`[socket] disconnected: ${socket.id}`);
  });
});

// ── Error handler — must be registered last ──────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`[server] running on http://localhost:${PORT}`);
});
