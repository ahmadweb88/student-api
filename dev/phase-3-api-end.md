# Phase 3: API End (Test, README, Deploy)

**Goal:** fully tested API, README written, live on Render.
**Done when:** the live URL passes all tests and you have the final `BASE_URL` for Android.

---

## Tasks

### 1. Full local testing (curl)
Success cases:
- [x] `GET /` → 200
- [x] Register → 201
- [x] Login → 200 + token
- [x] List students → 200
- [x] Get one student → 200
- [x] Me → 200
- [x] Update myself → 200
- [x] Delete myself → 200

Failure cases:
- [x] Invalid input (short name, bad email, bad phone, short password) → 400
- [x] Duplicate email → 409
- [x] Wrong password → 401
- [x] No token / bad token → 401
- [x] Edit or delete another student → 403
- [x] Unknown id → 404
- [x] id = `abc` → 400
- [x] Update to an email already used → 409

### 2. README.md
- [x] What the API does
- [x] Setup steps (`npm install`, `.env`, `npm run dev`)
- [x] Env vars table
- [x] Endpoint table
- [x] curl examples
- [x] Note about Render sleep (~50s first request)

### 3. GitHub (**I ask you before pushing**)
- [x] `git init`, check `.env` is ignored
- [x] First commit
- [x] Create GitHub repo and push → https://github.com/ahmadweb88/student-api (private)

### 4. Render (**you do the account steps, I guide you**)
- [x] New → Web Service → connect the GitHub repo
- [x] Build command: `npm install`
- [x] Start command: `npm start`
- [x] Health check path: `/`
- [x] Add env vars: `DATABASE_URL`, `JWT_SECRET` (Render sets `PORT` itself)
- [x] Deploy is green

### 5. Live testing
- [x] Run the main success + failure tests on the Render URL
- [x] Give the final `BASE_URL` → `https://student-api-qiv4.onrender.com/`

---

## Notes for the Android app
- Render free tier sleeps after ~15 min idle. The first request can take **~50 seconds**, so set the timeout to ~60s.
- Emulator + local server → `http://10.0.2.2:3000/`
- Real app → the Render `https://` URL
