# Student API: Requirements and Plan

A simple REST API for the university assignment. The Android app uses it to register, log in and manage students.

---

## 1. What we are building

| Feature | What it means |
|---|---|
| Register | A new student signs up with name, email, phone and password |
| Login | Student logs in with email and password and gets a **JWT token** |
| Student CRUD | List all students, see one student, see "me", update myself, delete myself |
| Protection | Update and delete need a token, and a student can only change **their own** account |

---

## 2. Tech stack

| Part | Tool |
|---|---|
| Runtime | Node.js 20+ (JavaScript, CommonJS, no TypeScript) |
| Web framework | Express |
| Database | PostgreSQL on **Neon** (cloud, free) |
| Hosting | **Render** (free Web Service) |
| Packages | express, pg, bcryptjs, jsonwebtoken, zod, cors, dotenv, morgan |
| Dev package | nodemon (auto-restart while coding) |

---

## 3. Folder structure (layers, like the Android app)

```
app_user_api/
├── server.js                         → starts the server (PORT or 3000)
├── src/
│   ├── app.js                        → Express setup: cors, json, morgan, routes, 404, errors
│   ├── config/
│   │   ├── db.js                     → database connection (pg Pool + SSL for Neon)
│   │   └── initDb.js                 → creates the students table if it does not exist
│   ├── repositories/
│   │   └── studentRepository.js      → ONLY SQL queries
│   ├── controllers/
│   │   ├── authController.js         → register, login
│   │   └── studentController.js      → list, getOne, me, update, delete
│   ├── middleware/
│   │   ├── auth.js                   → checks "Authorization: Bearer <token>"
│   │   └── errorHandler.js           → one place for all errors
│   ├── validators/
│   │   └── studentValidators.js      → zod rules for input
│   └── routes/
│       ├── authRoutes.js
│       └── studentRoutes.js
├── .env.example   .gitignore   README.md   package.json
```

**How a request flows:**
`Route → (auth middleware) → Controller → Validator → Repository → Database`

---

## 4. Database

Table `students`:

| Column | Type | Rule |
|---|---|---|
| id | SERIAL | primary key |
| name | TEXT | required |
| email | TEXT | required, unique, saved in lowercase |
| phone | TEXT | required |
| password_hash | TEXT | required (never sent back to the app) |
| created_at | TIMESTAMPTZ | default now() |
| updated_at | TIMESTAMPTZ | default now(), set again on every update |

All SQL uses parameters (`$1, $2`) to block SQL injection.

---

## 5. API endpoints

Student object (sent back everywhere, **never** with the password):
```json
{ "id": 1, "name": "Ali Khan", "email": "ali@gmail.com", "phone": "03001234567", "createdAt": "..." }
```
Every error looks like: `{ "message": "readable text" }`

| # | Method | URL | Token? | Success | Errors |
|---|---|---|---|---|---|
| 1 | GET | `/` | No | 200 `{ "status": "ok" }` | none |
| 2 | POST | `/api/auth/register` | No | 201 message + student | 400 invalid, 409 email taken |
| 3 | POST | `/api/auth/login` | No | 200 token + student | 400 invalid, 401 wrong email/password |
| 4 | GET | `/api/students` | No | 200 list (by id) | none |
| 5 | GET | `/api/students/me` | Yes | 200 my student | 401 |
| 6 | GET | `/api/students/:id` | No | 200 student | 400 bad id, 404 |
| 7 | PUT | `/api/students/:id` | Yes | 200 updated student | 400, 401, 403 not you, 404, 409 email taken |
| 8 | DELETE | `/api/students/:id` | Yes | 200 `{ "message": "Student deleted" }` | 401, 403, 404 |

Missing, wrong or expired token → **401** `{ "message": "Unauthorized" }`
`/me` is registered **before** `/:id`, otherwise Express would read "me" as an id.

---

## 6. Rules

- **Validation (zod):** name 2–50 chars, valid email, phone 10–15 digits (a leading `+` is allowed), password at least 6 chars.
- **Update (PUT):** all fields are optional, but at least one is required (an empty body gives 400).
- **Password:** bcrypt hash with 10 rounds.
- **JWT:** payload `{ id }`, secret from `JWT_SECRET`, expires in **7 days**.
- **CORS:** open to all origins (the mobile app needs it).
- **Errors:** correct status codes, no stack traces sent to the client.
- **Secrets:** `.env` is never committed, only `.env.example` with placeholders.

Environment variables:

| Name | Example |
|---|---|
| DATABASE_URL | `postgresql://user:pass@host/db?sslmode=require` |
| JWT_SECRET | a long random string |
| PORT | 3000 (Render sets it by itself) |

---

## 7. Step-by-step plan

| Step | Task | Done when |
|---|---|---|
| 1 | Create Neon project + database (with the Neon tool) and put the URL in `.env` | Connection works |
| 2 | `npm init`, install packages, add `dev` and `start` scripts | `npm run dev` starts |
| 3 | Write db config + auto-create table | Table exists in Neon |
| 4 | Repository → validators → controllers → middleware → routes → app | Code complete |
| 5 | Test every endpoint with curl (success **and** failure cases) | All results match the table above |
| 6 | Write README (setup, env vars, endpoints, curl examples) | README done |
| 7 | Push to GitHub (**I ask you first**) | Repo online |
| 8 | Render Web Service: build `npm install`, start `npm start`, health check `/`, add env vars | Deploy is green |
| 9 | Test the live URL and give you the final `BASE_URL` for Android | Live tests pass |

**Failure cases we will test:** wrong password (401), no token (401), bad token (401), editing or deleting another student (403), duplicate email (409), invalid input (400), unknown id (404).

---

## 8. Things to remember

- **Render free tier sleeps** after about 15 min of no use. The first request after that can take **~50 seconds**. Set a longer timeout in the Android app (e.g. 60s).
- **Neon free tier** also sleeps, but wakes up in about 1 second.
- `GET /api/students` is public and shows every student's email and phone. That is fine for the assignment, but say so if your instructor asks about privacy.
- Android emulator: use `http://10.0.2.2:3000` for local testing, and the Render `https://...onrender.com` URL for the real app.
