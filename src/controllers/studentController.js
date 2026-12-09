// Student CRUD: list, getOne, me, update, delete.
// Express 5 sends errors thrown in async functions to the error handler automatically.

const bcrypt = require('bcryptjs');
const studentRepository = require('../repositories/studentRepository');
const { updateSchema, validate } = require('../validators/studentValidators');
const httpError = require('../utils/httpError');

// Turns the :id from the URL into a number. "abc" or "-1" → 400.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw httpError(400, 'Invalid student id');
  }
  return id;
}

// Finds a student or throws 404.
async function findOr404(id) {
  const student = await studentRepository.findById(id);
  if (!student) {
    throw httpError(404, 'Student not found');
  }
  return student;
}

// A student may only change their own account.
function checkOwner(req, id) {
  if (req.studentId !== id) {
    throw httpError(403, 'You can only change your own account');
  }
}

// GET /api/students
async function list(req, res) {
  const students = await studentRepository.findAll();
  res.json(students);
}

// GET /api/students/:id
async function getOne(req, res) {
  const id = parseId(req.params.id);
  res.json(await findOr404(id));
}

// GET /api/students/me (needs token)
async function me(req, res) {
  res.json(await findOr404(req.studentId));
}

// PUT /api/students/:id (needs token)
async function update(req, res) {
  const id = parseId(req.params.id);
  await findOr404(id);
  checkOwner(req, id);

  const data = validate(updateSchema, req.body);

  // New email must not belong to someone else
  if (data.email) {
    const other = await studentRepository.findByEmail(data.email);
    if (other && other.id !== id) {
      throw httpError(409, 'Email already registered');
    }
  }

  // New password → store its hash
  const fields = { name: data.name, email: data.email, phone: data.phone };
  if (data.password) {
    fields.passwordHash = await bcrypt.hash(data.password, 10);
  }

  const student = await studentRepository.update(id, fields);
  res.json(student);
}

// DELETE /api/students/:id (needs token)
async function remove(req, res) {
  const id = parseId(req.params.id);
  await findOr404(id);
  checkOwner(req, id);

  await studentRepository.remove(id);
  res.json({ message: 'Student deleted' });
}

module.exports = { list, getOne, me, update, remove };
