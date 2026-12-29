const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sendSuccess } = require('./utils/response');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { validatePaginationQuery } = require('./middlewares/validate.middleware');

const app = express();

// Basic security headers & hardening
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Core Middlewares (supports comma-separated CLIENT_URL for InfinityFree HTTP/HTTPS + local dev)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Global pagination query validation on API routes
app.use('/api', validatePaginationQuery);

// Serve locally uploaded files when Cloudinary fallback is active
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  return sendSuccess(
    res,
    {
      service: 'animal-rescue-backend',
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    },
    'Backend API is running'
  );
});

// ============================================================
// Modular Routes
// ============================================================
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/users/users.routes'));
app.use('/api/lost-found', require('./modules/lost-found/lostFound.routes'));
app.use('/api/ai-matching', require('./modules/ai-matching/aiMatching.routes'));
app.use('/api/claims', require('./modules/ownership-claims/claims.routes'));
app.use('/api/adoptions', require('./modules/adoptions/adoptions.routes'));
app.use('/api/marketplace', require('./modules/marketplace/marketplace.routes'));
app.use('/api/rescues', require('./modules/rescues/rescues.routes'));
app.use('/api/shelters', require('./modules/shelters/shelters.routes'));
app.use('/api/medical-records', require('./modules/medical-records/medical.routes'));
app.use('/api/admin', require('./modules/admin/admin.routes'));

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
