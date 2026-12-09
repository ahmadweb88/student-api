# Progress Tracker

Full plan: [../requirements.md](../requirements.md)

| Phase | File | Status |
|---|---|---|
| 1. Foundation | [phase-1-foundation.md](phase-1-foundation.md) | ✅ Done |
| 2. Routes (Auth + Students) | [phase-2-routes.md](phase-2-routes.md) | ✅ Done |
| 3. API End (Test, README, Deploy) | [phase-3-api-end.md](phase-3-api-end.md) | ✅ Done |

Status: ⬜ Not started · 🟡 In progress · ✅ Done

## Project info (no secrets here)
- Neon project: `student-api` (id `noisy-dew-74725505`), region Singapore (`aws-ap-southeast-1`)
- Database: `student_db`, Postgres 18
- Real connection string + JWT secret: only in `.env` (git-ignored)
- Tip: choose **Singapore** on Render too, so the API and database are close (faster)

## Log
- 2026-12-09: Plan and phases written.
- 2026-12-09: Phase 1 done. Neon project created, packages installed (Express 5, Zod 4), server runs,
  `students` table created, `GET /` → 200, unknown route → 404, bad JSON → 400.
  Switched `sslmode=require` → `verify-full` to remove the pg SSL warning.
- 2026-12-09: Phase 2 done. Repository, zod validators, JWT middleware, controllers, routes.
  36 local curl tests passed (register, login, list, get, me, update, delete + all failure cases).
- 2026-12-09: Phase 3 done. README written, pushed to GitHub (private: ahmadweb88/student-api),
  deployed on Render (Singapore, free). 38 live tests passed (all endpoints, failures, 404, CORS).
  **Live BASE_URL: https://student-api-qiv4.onrender.com/**
