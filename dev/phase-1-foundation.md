# Phase 1: Foundation

**Goal:** the project runs, connects to Neon and creates the `students` table.
**Done when:** `npm run dev` starts, `GET /` returns `{ "status": "ok" }`, and the table exists in Neon.

---

## Tasks

### 1. Database (Neon)
- [x] Create a Neon project + database (using the Neon tool)
- [x] Get the connection string (`DATABASE_URL`)

### 2. Project setup
- [x] `npm init -y`
- [x] Install: `express pg bcryptjs jsonwebtoken zod cors dotenv morgan`
- [x] Install dev: `nodemon`
- [x] Add scripts in `package.json`:
  - `"start": "node server.js"`
  - `"dev": "nodemon server.js"`
- [x] Set `"engines": { "node": ">=20" }`

### 3. Secrets and git safety
- [x] `.env` with real `DATABASE_URL`, `JWT_SECRET` (long random string), `PORT=3000`
- [x] `.env.example` with placeholders only
- [x] `.gitignore` → `node_modules/`, `.env`

### 4. Files
| File | What it does |
|---|---|
| `src/config/db.js` | Creates a pg `Pool` from `DATABASE_URL` with SSL (Neon needs it) |
| `src/config/initDb.js` | Runs `CREATE TABLE IF NOT EXISTS students (...)` on startup |
| `src/middleware/errorHandler.js` | Catches all errors, sends `{ message }`, never a stack trace |
| `src/app.js` | Express app: cors, json, morgan, `GET /` health check, 404, error handler |
| `server.js` | Loads `.env`, runs `initDb`, then starts listening on `PORT` |

---

## Check before moving on
- [x] `npm run dev` starts without errors
- [x] `curl http://localhost:3000/` → `{ "status": "ok" }`
- [x] `curl http://localhost:3000/abc` → 404 `{ "message": "Route not found" }`
- [x] `students` table is visible in Neon with all 7 columns
- [x] `.env` is listed in `.gitignore` (git itself starts in Phase 3)

## Explain to instructor
- **Why a Pool?** It keeps a few database connections open and reuses them, so each request is faster.
- **Why initDb?** The table is created automatically the first time the server starts, on any machine.
- **Why an error handler?** All errors go to one place, so responses always look the same.
