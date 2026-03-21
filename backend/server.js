/**
 * CIQ Dashboard - Express Server
 * Entry point: registers all middleware, routes, and starts the HTTP server.
 */

const express    = require('express');
const cors       = require('cors');
const mongoose   = require('mongoose');
const dotenv     = require('dotenv');

dotenv.config();

const authRoutes    = require('./routes/authRoutes');
const dataRoutes    = require('./routes/dataRoutes');
const alertRoutes   = require('./routes/alertRoutes');
const actionRoutes  = require('./routes/actionRoutes');
const reportRoutes  = require('./routes/reportRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/data',    dataRoutes);
app.use('/api/alerts',  alertRoutes);
app.use('/api/actions', actionRoutes);
app.use('/api/report',  reportRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status:    'ok',
    timestamp: new Date().toISOString(),
    db:        mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// 404 handler
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// Global error handler
app.use(errorHandler);

// ── Database + Start ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅  MongoDB connected:', process.env.MONGODB_URI);
    app.listen(PORT, () => console.log(`🚀  CIQ Backend running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message);
    console.log('⚠️   Starting server WITHOUT database (mock mode)…');
    app.listen(PORT, () => console.log(`🚀  CIQ Backend (mock mode) on http://localhost:${PORT}`));
  });

module.exports = app;
