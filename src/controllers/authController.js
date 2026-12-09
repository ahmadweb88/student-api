// Register and login.

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const studentRepository = require('../repositories/studentRepository');
const { registerSchema, loginSchema, validate } = require('../validators/studentValidators');
const httpError = require('../utils/httpError');

const SALT_ROUNDS = 10; // how much work bcrypt does; 10 is the common default

// POST /api/auth/register
async function register(req, res) {
  const { name, email, phone, password } = validate(registerSchema, req.body);

  // Email must be unique
  const existing = await studentRepository.findByEmail(email);
  if (existing) {
    throw httpError(409, 'Email already registered');
  }

  // Never store the real password, only its hash
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const student = await studentRepository.create({ name, email, phone, passwordHash });

  res.status(201).json({ message: 'Registered successfully', student });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = validate(loginSchema, req.body);

  const row = await studentRepository.findByEmail(email);

  // Same message for "no such email" and "wrong password",
  // so nobody can find out which emails are registered.
  const passwordOk = row ? await bcrypt.compare(password, row.password_hash) : false;
  if (!passwordOk) {
    throw httpError(401, 'Invalid email or password');
  }

  // Token contains only the student id, signed with our secret, valid for 7 days
  const token = jwt.sign({ id: row.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

  res.json({ token, student: studentRepository.toStudent(row) });
}

module.exports = { register, login };
