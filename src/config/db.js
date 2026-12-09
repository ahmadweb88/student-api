// Database connection.
// A "Pool" keeps a few connections open and reuses them,
// so every request does not need to open a new connection (faster).

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing. Add it to your .env file.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Neon only accepts encrypted (SSL) connections.
  ssl: { rejectUnauthorized: true },
  max: 5, // at most 5 connections at the same time (enough for a small app)
});

// If an idle connection breaks (e.g. Neon goes to sleep), log it instead of crashing.
pool.on('error', (err) => {
  console.error('Unexpected database error:', err.message);
});

module.exports = pool;
