# Phase 3: API End (Test, README, Deploy)

**Goal:** fully tested API, README written, live on Render.
**Done when:** the live URL passes all tests and you have the final `BASE_URL` for Android.

---

## Tasks

### 1. Full local testing (curl)
Success cases:
- [ ] `GET /` → 200
- [ ] Register → 201
- [ ] Login → 200 + token
- [ ] List students → 200
- [ ] Get one student → 200
- [ ] Me → 200
- [ ] Update myself → 200
- [ ] Delete myself → 200

Failure cases:
- [ ] Invalid input (short name, bad email, bad phone, short password) → 400
- [ ] Duplicate email → 409
- [ ] Wrong password → 401
- [ ] No token / bad token → 401
- [ ] Edit or delete another student → 403
- [ ] Unknown id → 404
- [ ] id = `abc` → 400
- [ ] Update to an email already used → 409

### 2. README.md
- [ ] What the API does
- [ ] Setup steps (`npm install`, `.env`, `npm run dev`)
- [ ] Env vars table
- [ ] Endpoint table
- [ ] curl examples
- [ ] Note about Render sleep (~50s first request)

### 3. GitHub (**I ask you before pushing**)
- [ ] `git init`, check `.env` is ignored
- [ ] First commit
- [ ] Create GitHub repo and push

### 4. Render (**you do the account steps, I guide you**)
- [ ] New → Web Service → connect the GitHub repo
- [ ] Build command: `npm install`
- [ ] Start command: `npm start`
- [ ] Health check path: `/`
- [ ] Add env vars: `DATABASE_URL`, `JWT_SECRET` (Render sets `PORT` itself)
- [ ] Deploy is green

### 5. Live testing
- [ ] Run the main success + failure tests on the Render URL
- [ ] Give the final `BASE_URL` → `https://<your-app>.onrender.com/`

---

## Notes for the Android app
- Render free tier sleeps after ~15 min idle. The first request can take **~50 seconds**, so set the timeout to ~60s.
- Emulator + local server → `http://10.0.2.2:3000/`
- Real app → the Render `https://` URL
