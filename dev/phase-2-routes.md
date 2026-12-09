# Phase 2: Routes (Auth + Students)

**Goal:** all 8 endpoints work locally, with validation, JWT and ownership checks.
**Done when:** every endpoint gives the right status code and JSON from the API table.

---

## Tasks (build in this order: bottom layer first)

### 1. Repository (only SQL)
`src/repositories/studentRepository.js`
- [x] `create({ name, email, phone, passwordHash })`
- [x] `findAll()` → ordered by id
- [x] `findById(id)`
- [x] `findByEmail(email)` → used by login (includes password_hash)
- [x] `update(id, fields)` → also sets `updated_at = now()`
- [x] `remove(id)`
- [x] `toStudent(row)` → turns a DB row into `{ id, name, email, phone, createdAt }` (no password)
- [x] Only `$1, $2...` parameters, never string concatenation

### 2. Validators (zod)
`src/validators/studentValidators.js`
- [x] `registerSchema` → name 2–50, email, phone 10–15 digits (optional `+`), password min 6
- [x] `loginSchema` → email, password
- [x] `updateSchema` → all optional, but at least one field
- [x] Email is trimmed and turned to lowercase

### 3. Auth middleware
`src/middleware/auth.js`
- [x] Reads `Authorization: Bearer <token>`
- [x] Verifies with `JWT_SECRET`, sets `req.studentId`
- [x] Missing/invalid/expired → 401 `{ "message": "Unauthorized" }`

### 4. Controllers
`src/controllers/authController.js`
- [x] `register` → validate, check email, hash password (10 rounds), save → 201
- [x] `login` → find by email, compare password, sign JWT `{ id }` 7d → 200

`src/controllers/studentController.js`
- [x] `list` → 200 array
- [x] `getOne` → 400 if id is not a number, 404 if not found
- [x] `me` → student from `req.studentId`
- [x] `update` → 403 if not owner, 404, 409 email taken, re-hash password if sent
- [x] `remove` → 403 if not owner, 404, 200 `{ "message": "Student deleted" }`

### 5. Routes
- [x] `src/routes/authRoutes.js` → `POST /register`, `POST /login`
- [x] `src/routes/studentRoutes.js` → `GET /`, `GET /me` (**before** `/:id`), `GET /:id`, `PUT /:id`, `DELETE /:id`
- [x] Mount in `app.js`: `/api/auth` and `/api/students`

---

## Quick checks (with curl)
- [x] Register → 201
- [x] Register same email → 409
- [x] Login → 200 with token
- [x] `GET /api/students/me` with token → 200
- [x] Response **never** has `password` or `password_hash`

## Explain to instructor
- **Repository:** the only file that talks to the database. Controllers never write SQL.
- **bcrypt:** we store a hash, not the real password. Even we cannot read it.
- **JWT:** after login, the app sends the token on each request so the server knows who it is.
- **403 vs 401:** 401 = we don't know who you are. 403 = we know you, but it's not your account.

---

## Notes from building
- Added `src/utils/httpError.js`: a tiny helper so controllers can `throw httpError(404, '...')`.
- PUT/DELETE check order: bad id → 400, student not found → 404, not your account → 403.
- Error handler also turns the database "duplicate email" error (code 23505) into 409, as a safety net.
- Tested locally with 36 curl requests (success + failure). All passed. Test data was deleted afterwards.
