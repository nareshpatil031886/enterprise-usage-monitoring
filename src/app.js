const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { syncDatabase } = require('./models');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const usageRoutes = require('./routes/usageRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev')); // Logger

// Database Sync
syncDatabase();

// Routes
app.use('/api', authRoutes); // /api/login
app.use('/api/usage', usageRoutes); // /api/usage
app.use('/api/admin', adminRoutes); // /api/admin/*

// Health Check
app.get('/', (req, res) => {
  res.send('Enterprise Usage Monitoring API is running.');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;
