// src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route — useful to test the server is alive
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/vets',    require('./routes/vet.routes'));
app.use('/api/clients', require('./routes/client.routes'));
app.use('/api/pets',    require('./routes/pet.routes'));
app.use('/api/appointments', require('./routes/appointment.routes'));
app.use('/api/protocols',    require('./routes/protocol.routes'));
app.use('/api',    require('./routes/reminder.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
// ...

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;