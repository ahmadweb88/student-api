// Input rules using zod. If the data breaks a rule, we answer 400 with a clear message.

const { z } = require('zod');
const httpError = require('../utils/httpError');

// Reusable rules for each field
const name = z
  .string({ error: 'Name is required' })
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must be at most 50 characters');

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase() // emails are always stored in lowercase
  .pipe(z.email('Email is not valid'));

const phone = z
  .string({ error: 'Phone is required' })
  .trim()
  .regex(/^\+?\d{10,15}$/, 'Phone must be 10-15 digits (a leading + is allowed)');

const password = z
  .string({ error: 'Password is required' })
  .min(6, 'Password must be at least 6 characters');

// POST /api/auth/register
const registerSchema = z.object({ name, email, phone, password });

// POST /api/auth/login (only check the format; the real check is in the controller)
const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});

// PUT /api/students/:id: every field is optional, but at least one must be sent
const updateSchema = z
  .object({ name, email, phone, password })
  .partial()
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'Send at least one field: name, email, phone or password',
  });

// Checks data against a schema. Returns the clean data, or throws a 400 error
// with the first problem found.
function validate(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    throw httpError(400, result.error.issues[0].message);
  }
  return result.data;
}

module.exports = { registerSchema, loginSchema, updateSchema, validate };
