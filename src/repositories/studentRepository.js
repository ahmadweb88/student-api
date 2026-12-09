// Repository = the ONLY place that talks to the database.
// Every query uses parameters ($1, $2...) so user input can never change the SQL
// (this protects against SQL injection).

const pool = require('../config/db');

// Columns we send back to the app. password_hash is NOT in this list.
const PUBLIC_COLUMNS = 'id, name, email, phone, created_at';

// Turns a database row (snake_case) into the JSON shape the app expects (camelCase).
function toStudent(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

// Add a new student. Returns the new student (without password).
async function create({ name, email, phone, passwordHash }) {
  const result = await pool.query(
    `INSERT INTO students (name, email, phone, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, phone, passwordHash]
  );
  return toStudent(result.rows[0]);
}

// All students, ordered by id.
async function findAll() {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM students ORDER BY id`);
  return result.rows.map(toStudent);
}

// One student by id, or null if not found.
async function findById(id) {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM students WHERE id = $1`, [id]);
  return result.rows[0] ? toStudent(result.rows[0]) : null;
}

// Used by login and email checks. Returns the RAW row (includes password_hash),
// so it must never be sent to the client directly.
async function findByEmail(email) {
  const result = await pool.query('SELECT * FROM students WHERE email = $1', [email]);
  return result.rows[0] || null;
}

// Update only the fields that were sent. Returns the updated student.
// fields can contain: name, email, phone, passwordHash
async function update(id, fields) {
  // Map JS field names to database column names (only these are allowed).
  const columns = { name: 'name', email: 'email', phone: 'phone', passwordHash: 'password_hash' };

  const setParts = [];
  const values = [];
  for (const [key, column] of Object.entries(columns)) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      setParts.push(`${column} = $${values.length}`); // e.g. "name = $1"
    }
  }
  setParts.push('updated_at = now()');
  values.push(id); // id is the last parameter

  const result = await pool.query(
    `UPDATE students SET ${setParts.join(', ')}
     WHERE id = $${values.length}
     RETURNING ${PUBLIC_COLUMNS}`,
    values
  );
  return result.rows[0] ? toStudent(result.rows[0]) : null;
}

// Delete a student. Returns true if a row was deleted.
async function remove(id) {
  const result = await pool.query('DELETE FROM students WHERE id = $1', [id]);
  return result.rowCount > 0;
}

module.exports = { create, findAll, findById, findByEmail, update, remove, toStudent };
