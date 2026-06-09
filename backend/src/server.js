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

const io = new Server(httpServer, {
cors: {
  origin: function(origin, callback) {
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
},
});

// ── Global middleware ────────────────────────────────────────
app.use(cors({
  origin: function(origin, callback) {
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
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
