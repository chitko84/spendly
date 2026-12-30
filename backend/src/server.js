require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { waitForDB, checkConnection } = require('./config/database');
const authMiddleware = require('./middleware/auth');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const targetRoutes = require('./routes/targetRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);

// Middleware
app.use(express.json());

const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Health endpoint (public)
app.get('/api/health', async (req, res) => {
  const dbConnected = await checkConnection();
  res.json({
    status: dbConnected ? 'ok' : 'degraded',
    api: 'running',
    database: dbConnected ? 'connected' : 'disconnected',
  });
});

// Auth routes (public)
app.use('/api/auth', authRoutes);

// Protected routes (require JWT)
app.use('/api/transactions', authMiddleware, transactionRoutes);
app.use('/api/budgets', authMiddleware, budgetRoutes);
app.use('/api/targets', authMiddleware, targetRoutes);

// Categories are shared reference data (read-only for most users, but management is protected)
app.use('/api/categories', categoryRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use(errorHandler);

// Start server
async function start() {
  try {
    await waitForDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Spendly API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
