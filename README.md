# Student API

**Live:** https://student-api-qiv4.onrender.com/

A REST API for student registration, JWT login and student CRUD. It is the backend for a student Android app.

- **Stack:** Node.js 20+, Express 5, PostgreSQL (Neon), deployed on Render
- **Security:** passwords hashed with bcrypt, login with JWT tokens (7 days), input checked with zod, SQL injection blocked with parameterized queries
- **Format:** JSON in and out, camelCase fields

---

## Project structure

The code is split into layers. A request goes **route → middleware → controller → validator → repository → database**.

```
server.js                         Starts the server
src/
  app.js                          Express app: cors, json, logging, routes, 404, error handler
  config/db.js                    Database connection pool (SSL for Neon)
  config/initDb.js                Creates the students table on startup
  routes/authRoutes.js            /api/auth/...
  routes/studentRoutes.js         /api/students/...
  middleware/auth.js              Checks the "Authorization: Bearer <token>" header
  middleware/errorHandler.js      Sends every error as { "message": "..." }
  controllers/authController.js   register, login
  controllers/studentController.js list, getOne, me, update, delete
  validators/studentValidators.js zod rules for input
  repositories/studentRepository.js All SQL queries
  utils/httpError.js              Helper to create errors with a status code
```

---

## Setup (run locally)

**Requirements:** Node.js 20 or newer, and a PostgreSQL database (for example a free one on [Neon](https://neon.tech)).

```bash
# 1. Install packages
npm install

# 2. Create your .env file from the example, then fill in real values
cp .env.example .env

# 3. Start in development mode (restarts on every code change)
npm run dev

# or start normally
npm start
```

The server runs at `http://localhost:3000`. The `students` table is created automatically on the first start.

### Environment variables

| Name | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgresql://USER:PASSWORD@HOST/DB?sslmode=verify-full` |
| `JWT_SECRET` | Yes | Long random string used to sign tokens. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | No | Server port (default `3000`; Render sets it automatically) |

Never commit `.env`. It is listed in `.gitignore`.

---

## Database

Table `students`:

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | Primary key |
| `name` | TEXT | Required |
| `email` | TEXT | Required, unique, stored in lowercase |
| `phone` | TEXT | Required |
| `password_hash` | TEXT | bcrypt hash, never returned by the API |
| `created_at` | TIMESTAMPTZ | Set on insert |
| `updated_at` | TIMESTAMPTZ | Set on insert and on every update |

---

## API

**Student object** (returned everywhere, never with the password):

```json
{ "id": 1, "name": "Ali Khan", "email": "ali@gmail.com", "phone": "03001234567", "createdAt": "2026-12-09T04:16:14.760Z" }
```

**Errors** always look like `{ "message": "readable text" }`.

| # | Method | Endpoint | Auth | Success | Errors |
|---|---|---|---|---|---|
| 1 | GET | `/` | – | 200 `{ "status": "ok" }` | – |
| 2 | POST | `/api/auth/register` | – | 201 `{ "message": "Registered successfully", "student": {...} }` | 400, 409 |
| 3 | POST | `/api/auth/login` | – | 200 `{ "token": "<jwt>", "student": {...} }` | 400, 401 |
| 4 | GET | `/api/students` | – | 200 `[ student, ... ]` (ordered by id) | – |
| 5 | GET | `/api/students/me` | Token | 200 the logged-in student | 401, 404 |
| 6 | GET | `/api/students/:id` | – | 200 student | 400, 404 |
| 7 | PUT | `/api/students/:id` | Token | 200 updated student | 400, 401, 403, 404, 409 |
| 8 | DELETE | `/api/students/:id` | Token | 200 `{ "message": "Student deleted" }` | 400, 401, 403, 404 |

**Auth:** send the header `Authorization: Bearer <token>`. A missing, invalid or expired token gives `401 { "message": "Unauthorized" }`.

**Status codes**

| Code | Meaning |
|---|---|
| 400 | Invalid input or invalid id (message says what is wrong) |
| 401 | Not logged in, or wrong email/password |
| 403 | Logged in, but trying to change another student's account |
| 404 | Student or route not found |
| 409 | Email already registered |
| 500 | Server error (details are only logged on the server) |

### Validation rules

| Field | Rule |
|---|---|
| `name` | 2–50 characters |
| `email` | Valid email (saved in lowercase) |
| `phone` | 10–15 digits, a leading `+` is allowed |
| `password` | At least 6 characters |

For `PUT`, every field is optional, but at least one must be sent.

---

## curl examples

Set the base URL first (use the Render URL for the live API):

```bash
BASE_URL=http://localhost:3000
```

**Health check**
```bash
curl $BASE_URL/
# {"status":"ok"}
```

**Register**
```bash
curl -X POST $BASE_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ali Khan","email":"ali@gmail.com","phone":"03001234567","password":"secret123"}'
# 201 {"message":"Registered successfully","student":{"id":1,"name":"Ali Khan",...}}
```

**Login** (copy the token from the response)
```bash
curl -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ali@gmail.com","password":"secret123"}'
# 200 {"token":"eyJhbGci...","student":{...}}

TOKEN=paste_the_token_here
```

**List all students / get one**
```bash
curl $BASE_URL/api/students
curl $BASE_URL/api/students/1
```

**My profile**
```bash
curl $BASE_URL/api/students/me -H "Authorization: Bearer $TOKEN"
```

**Update my account** (send only the fields to change)
```bash
curl -X PUT $BASE_URL/api/students/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Ali Raza","phone":"03111234567"}'
```

**Delete my account**
```bash
curl -X DELETE $BASE_URL/api/students/1 -H "Authorization: Bearer $TOKEN"
# {"message":"Student deleted"}
```

**Failure examples**
```bash
# Wrong password → 401 {"message":"Invalid email or password"}
curl -X POST $BASE_URL/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"ali@gmail.com","password":"wrong"}'

# No token → 401 {"message":"Unauthorized"}
curl $BASE_URL/api/students/me

# Editing another student → 403 {"message":"You can only change your own account"}
curl -X PUT $BASE_URL/api/students/2 -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" -d '{"name":"Hacked"}'
```

> On Windows PowerShell, use `curl.exe` and put the JSON in single quotes, or use Git Bash.

---

## Deploy on Render

1. Push this project to a GitHub repository (without `.env`).
2. On [Render](https://render.com): **New → Web Service** → connect the repository.
3. Settings:
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Health check path:** `/`
4. Add environment variables: `DATABASE_URL` and `JWT_SECRET` (Render sets `PORT` itself).
5. Deploy. The API URL looks like `https://<service-name>.onrender.com`.

> **Note: Render free tier sleeps.** After about 15 minutes with no requests, the service goes to sleep. The first request after that can take **~50 seconds** while it wakes up. The Android app should use a long timeout (about 60 seconds).

---

## Using it from Android

- Live API: `https://student-api-qiv4.onrender.com/`
- Local server from the Android emulator: `http://10.0.2.2:3000/`
- Save the `token` from login and send it as `Authorization: Bearer <token>` on protected requests.
