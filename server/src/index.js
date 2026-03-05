/**
 * MediVision AI — Node.js API Gateway
 * Main entry point
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const diagnoseRoutes = require('./routes/diagnose');
const hospitalRoutes = require('./routes/hospitals');
const historyRoutes = require('./routes/history');

const app = express();
const PORT = process.env.NODE_PORT || 5000;

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --------------- Routes ---------------
app.use('/api/auth', authRoutes);
app.use('/api/diagnose', diagnoseRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/history', historyRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'medivision-gateway', timestamp: new Date().toISOString() });
});

// --------------- Global Error Handler ---------------
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Internal server error',
  });
});

// --------------- Start ---------------
app.listen(PORT, () => {
  console.log(`✅ MediVision API Gateway running on http://localhost:${PORT}`);
});
