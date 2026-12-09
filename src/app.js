// Builds the Express app: middleware, routes, 404 and error handler.
// It does NOT start the server; server.js does that.

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// 1. Middleware (runs on every request, in this order)
app.use(cors()); // allow requests from any origin (the Android app)
app.use(express.json()); // read JSON request bodies into req.body
app.use(morgan('dev')); // log each request, e.g. "GET / 200 3 ms"

// 2. Health check: Render calls this to see if the server is alive
app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

// 3. API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));

// 4. No route matched → 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 5. Error handler (must be last)
app.use(errorHandler);

module.exports = app;
