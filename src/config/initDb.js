// Creates the "students" table when the server starts.
// "IF NOT EXISTS" means it does nothing if the table is already there,
// so it is safe to run every time.

const pool = require('./db');

const createStudentsTable = `
  CREATE TABLE IF NOT EXISTS students (
    id            SERIAL PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    phone         TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
  );
`;

async function initDb() {
  await pool.query(createStudentsTable);
  console.log('Database ready: students table exists');
}

module.exports = initDb;
