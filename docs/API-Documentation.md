# Student API: Complete Guide

**Live URL:** `https://student-api-qiv4.onrender.com/`
**Version:** 1.0 · **Last updated:** 9 December 2026

This guide explains the Student API in simple words. After reading it, you should be able to **use** the API from any app and **change** the code yourself.

---

## Contents

1. What this API does
2. Words you need to know
3. How the system is built
4. How one request travels through the code
5. Getting started
6. Data formats
7. Endpoints, one by one
8. How JWT login works
9. How passwords and data are protected
10. Validation rules
11. Status codes cheat sheet
12. Rate limiting
13. Using the API from Android
14. Running the project on your computer
15. Code map: where to change what
16. Known limits
17. Frequently asked questions

---

## 1. What this API does

The Student API is the **backend** (server part) of a student Android app. It lets a student:

- **Register:** create an account with name, email, phone and password
- **Log in:** get a **token**, which works like a digital ID card
- **See students:** the list of all students, or one student
- **See "me":** the student who is logged in
- **Update** or **delete** their own account, but never someone else's

The app and the server talk over the internet using **JSON** (a simple text format for data).

---

## 2. Words you need to know

| Word | Simple meaning |
|---|---|
| **API** | A set of URLs that an app can call to get or change data. |
| **Endpoint** | One URL + one method, e.g. `POST /api/auth/login`. |
| **Method** | The type of action: `GET` = read, `POST` = create/send, `PUT` = update, `DELETE` = remove. |
| **Request** | What the app sends to the server (URL, method, headers, body). |
| **Response** | What the server sends back (status code + JSON body). |
| **JSON** | Text format for data, e.g. `{ "name": "Ali" }`. |
| **Header** | Extra information sent with a request, e.g. `Authorization: Bearer <token>`. |
| **Status code** | A number that says how the request went: `200` OK, `404` not found, etc. |
| **Token / JWT** | A signed piece of text the server gives you after login. You show it to prove who you are. |
| **Hash** | A one-way "scramble" of a password. You cannot turn it back into the password. |
| **Database** | Where data is stored permanently. Here: PostgreSQL on Neon. |
| **Middleware** | Code that runs *before* the main code of a request, e.g. the token check. |
| **Base URL** | The start of every address: `https://student-api-qiv4.onrender.com` |

---

## 3. How the system is built

```
┌──────────────┐   HTTPS + JSON   ┌────────────────────────┐    SQL over SSL    ┌──────────────────┐
│  Android app │ ───────────────► │  Student API (Node.js)  │ ─────────────────► │  PostgreSQL DB   │
│  (client)    │ ◄─────────────── │  Express · on Render    │ ◄───────────────── │  on Neon         │
└──────────────┘                  └────────────────────────┘                    └──────────────────┘
```

| Part | Technology | Job |
|---|---|---|
| Client | Android app (or curl, Postman, browser) | Sends requests, shows results |
| Server | Node.js 20+ with **Express 5** | Checks input, checks tokens, runs the logic |
| Hosting | **Render** (free Web Service, Singapore) | Runs the server on the internet |
| Database | **PostgreSQL** on **Neon** (Singapore) | Stores students permanently |

**Packages used**

| Package | Why |
|---|---|
| `express` | The web framework: routes, requests, responses |
| `pg` | Talks to PostgreSQL |
| `bcryptjs` | Hashes passwords |
| `jsonwebtoken` | Creates and checks JWT tokens |
| `zod` | Checks that input is valid |
| `cors` | Allows apps from any origin to call the API |
| `dotenv` | Reads secrets from the `.env` file |
| `morgan` | Prints one log line per request |
| `nodemon` (dev only) | Restarts the server when code changes |

---

## 4. How one request travels through the code

The code is split into **layers**. Each layer has one job.

```
Request
   │
   ▼
1. app.js ............ cors, read JSON body, log the request
   │
   ▼
2. routes/ ........... which code handles this URL + method?
   │
   ▼
3. middleware/auth.js  (only protected routes) is the token valid?  ── no ──► 401 Unauthorized
   │ yes
   ▼
4. controllers/ ...... the logic: check id, check owner, call validator, call repository
   │
   ▼
5. validators/ ....... is the input valid? (zod)  ── no ──► 400 with a message
   │ yes
   ▼
6. repositories/ ..... the SQL query (only this layer talks to the database)
   │
   ▼
7. Database (Neon) ... returns rows
   │
   ▼
Response (JSON)

If anything throws an error at any step → middleware/errorHandler.js → { "message": "..." }
```

**Example: `PUT /api/students/5` with a token**

1. `app.js` reads the JSON body.
2. `studentRoutes.js` sends it to `auth` first, then to `studentController.update`.
3. `auth.js` checks the token → finds student id `5` inside → saves it as `req.studentId`.
4. The controller checks: is `5` a valid number? Does student 5 exist? Is the logged-in student = 5?
5. The validator checks the new name, email, phone or password.
6. The repository runs `UPDATE students SET ... WHERE id = $1`.
7. The updated student is sent back with status `200`.

---

## 5. Getting started

**Base URL:** `https://student-api-qiv4.onrender.com`

Try it in a browser: open the base URL. You should see:

```json
{ "status": "ok" }
```

> ⏱ **The first request can be slow.** The server is on Render's free plan. After about **15 minutes** with no requests it goes to sleep. The next request wakes it up, which can take **about 50 seconds**. After that it is fast again. Use a timeout of **60 seconds** in your app.

**Tools for testing:** a browser (only for GET), **curl** (command line), **Postman** or **Thunder Client** (VS Code extension).

---

## 6. Data formats

### The student object

Every endpoint that returns a student uses this exact shape:

```json
{
  "id": 1,
  "name": "Ali Khan",
  "email": "ali@gmail.com",
  "phone": "03001234567",
  "createdAt": "2026-12-09T05:27:12.103Z"
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | number | Given by the database, starts at 1 |
| `name` | text | 2–50 characters |
| `email` | text | Always lowercase, unique |
| `phone` | text | 10–15 digits, may start with `+` |
| `createdAt` | text (date) | ISO 8601 time in UTC |

The password is **never** returned, not even as a hash.

### The error object

Every error has the same shape:

```json
{ "message": "Readable explanation of what went wrong" }
```

So the app only needs to read `message` to show an error to the user.

### Requests with a body

Send JSON and add this header:

```
Content-Type: application/json
```

---

## 7. Endpoints, one by one

### Summary

| # | Method | Endpoint | Needs token? | What it does |
|---|---|---|---|---|
| 1 | GET | `/` | No | Health check |
| 2 | POST | `/api/auth/register` | No | Create an account |
| 3 | POST | `/api/auth/login` | No | Log in, get a token |
| 4 | GET | `/api/students` | No | List all students |
| 5 | GET | `/api/students/me` | **Yes** | The logged-in student |
| 6 | GET | `/api/students/:id` | No | One student |
| 7 | PUT | `/api/students/:id` | **Yes** | Update **your own** account |
| 8 | DELETE | `/api/students/:id` | **Yes** | Delete **your own** account |

`:id` means "put a number here", e.g. `/api/students/3`.

---

### 1. Health check

`GET /`

Used by Render to check the server is alive. You can use it to wake the server up.

**Response `200`**
```json
{ "status": "ok" }
```

---

### 2. Register

`POST /api/auth/register`

**Body**
```json
{
  "name": "Ali Khan",
  "email": "ali@gmail.com",
  "phone": "03001234567",
  "password": "secret123"
}
```

**Response `201` Created**
```json
{
  "message": "Registered successfully",
  "student": { "id": 1, "name": "Ali Khan", "email": "ali@gmail.com", "phone": "03001234567", "createdAt": "2026-12-09T05:27:12.103Z" }
}
```

**Errors**

| Code | When | Example message |
|---|---|---|
| 400 | A field is missing or breaks a rule | `"Phone must be 10-15 digits (a leading + is allowed)"` |
| 409 | The email is already used | `"Email already registered"` |

Notes: `ALI@Gmail.com` is saved as `ali@gmail.com`. Registering does **not** log you in; call login next.

---

### 3. Login

`POST /api/auth/login`

**Body**
```json
{ "email": "ali@gmail.com", "password": "secret123" }
```

**Response `200`**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0Ijo...",
  "student": { "id": 1, "name": "Ali Khan", "email": "ali@gmail.com", "phone": "03001234567", "createdAt": "..." }
}
```

**Errors**

| Code | When | Message |
|---|---|---|
| 400 | Email or password missing / email not valid | e.g. `"Email is not valid"` |
| 401 | Wrong email **or** wrong password | `"Invalid email or password"` |

The message is the same for a wrong email and a wrong password, so nobody can find out which emails are registered.

**Save the `token`.** You need it for endpoints 5, 7 and 8.

---

### 4. List all students

`GET /api/students`

**Response `200`**: an array, ordered by `id`:
```json
[
  { "id": 1, "name": "Ali Khan", "email": "ali@gmail.com", "phone": "03001234567", "createdAt": "..." },
  { "id": 2, "name": "Sara Ahmed", "email": "sara@gmail.com", "phone": "+923001234567", "createdAt": "..." }
]
```
If there are no students, you get `[]`.

---

### 5. My profile

`GET /api/students/me`, **token required**

**Header**
```
Authorization: Bearer <token>
```

**Response `200`**: the logged-in student.

**Errors**

| Code | When |
|---|---|
| 401 | No token, wrong token or expired token → `"Unauthorized"` |
| 404 | The account was deleted → `"Student not found"` |

---

### 6. One student

`GET /api/students/:id`

Example: `GET /api/students/1`

**Response `200`**: one student object.

**Errors**

| Code | When | Message |
|---|---|---|
| 400 | `:id` is not a positive whole number (e.g. `abc`) | `"Invalid student id"` |
| 404 | No student with that id | `"Student not found"` |

---

### 7. Update my account

`PUT /api/students/:id`, **token required**

Send **only the fields you want to change**. At least one is needed.

**Body (example)**
```json
{ "name": "Ali Raza", "phone": "03111234567" }
```
You can also send `email` and/or `password`.

**Response `200`**: the updated student.

**Errors** (checked in this order)

| Code | When | Message |
|---|---|---|
| 401 | No / bad / expired token | `"Unauthorized"` |
| 400 | `:id` is not a number | `"Invalid student id"` |
| 404 | No student with that id | `"Student not found"` |
| 403 | The id is **not your own** | `"You can only change your own account"` |
| 400 | Empty body or a field breaks a rule | e.g. `"Send at least one field: name, email, phone or password"` |
| 409 | New email belongs to someone else | `"Email already registered"` |

After a password change, the old password stops working at once. Tokens you already have keep working until they expire.

---

### 8. Delete my account

`DELETE /api/students/:id`, **token required**

**Response `200`**
```json
{ "message": "Student deleted" }
```

**Errors:** `401`, `400` (bad id), `404` (not found), `403` (not your own account), as in Update.

After deleting, the app should remove the saved token and go to the login screen.

---

## 8. How JWT login works

### The idea in one sentence

When you log in, the server gives you a **signed ticket** (the JWT). On every protected request you show the ticket, and the server checks the signature to know who you are, **without asking for the password again**.

### Step by step

```
   Android app                                   Server                          Database
       │                                            │                                │
  1.   │ POST /api/auth/login {email, password} ──► │                                │
       │                                            │ 2. find student by email ─────►│
       │                                            │◄───────────── row + password hash
       │                                            │ 3. bcrypt.compare(password, hash)
       │                                            │ 4. if OK: sign token {id} with JWT_SECRET (7 days)
       │ ◄─────────────────── 200 {token, student}  │                                │
  5.   │ save token on the phone                    │                                │
       │                                            │                                │
  6.   │ GET /api/students/me                       │                                │
       │ Authorization: Bearer <token> ───────────► │                                │
       │                                            │ 7. verify signature + expiry   │
       │                                            │    → req.studentId = id         │
       │                                            │ 8. find student by id ────────►│
       │ ◄──────────────────────── 200 {student}    │◄───────────────────────────────│
```

### What is inside a token?

A JWT has **3 parts**, separated by dots: `header.payload.signature`

| Part | Contains | Example (decoded) |
|---|---|---|
| Header | The signing method | `{ "alg": "HS256", "typ": "JWT" }` |
| Payload | The data | `{ "id": 1, "iat": 1796794032, "exp": 1797398832 }` |
| Signature | A code made from header + payload + **JWT_SECRET** | (random-looking text) |

- `id`: the student's id (the only personal data inside)
- `iat`: "issued at", when the token was made
- `exp`: "expires", 7 days after `iat`

⚠ The payload is only **encoded, not encrypted**: anyone can read it (try pasting a token at jwt.io). That is why we put **only the id** in it, never the password or email.

### Why can't someone fake a token?

The signature is made with `JWT_SECRET`, a long random secret that only the server knows. If anyone changes even one letter of the payload (for example, changes `"id": 1` to `"id": 2`), the signature no longer matches and the server answers `401 Unauthorized`.

### Token rules in this API

| Rule | Value |
|---|---|
| Algorithm | HS256 |
| Payload | `{ id }` (+ `iat`, `exp` added automatically) |
| Lifetime | **7 days** |
| How to send | Header `Authorization: Bearer <token>` |
| Missing / wrong / expired | `401 { "message": "Unauthorized" }` |

### Logging out

There is no logout endpoint. To log out, the app **deletes the saved token**. Without the token, the app can't make protected requests anymore.

### 401 vs 403

| Code | Meaning | Example |
|---|---|---|
| **401 Unauthorized** | "I don't know who you are." | No token, fake token, expired token |
| **403 Forbidden** | "I know who you are, but you can't do this." | Ali (id 1) tries to edit Sara (id 2) |

---

## 9. How passwords and data are protected

| Protection | How |
|---|---|
| **Passwords are hashed** | bcrypt with 10 rounds. The database stores only the hash, e.g. `$2b$10$Xy...`. Even the developer cannot read the real password. |
| **Passwords are never returned** | Every response goes through `toStudent()`, which leaves out `password_hash`. |
| **No SQL injection** | Every query uses parameters (`$1`, `$2`), so user input is always treated as data, never as SQL. |
| **Only owners can change data** | PUT and DELETE compare the token's id with `:id` → otherwise `403`. |
| **Input is checked** | zod rules on every body (see section 10). |
| **HTTPS** | Render serves the API over HTTPS, so data is encrypted on the way. |
| **Database over SSL** | The connection to Neon is encrypted (`sslmode=verify-full`). |
| **Secrets outside code** | `DATABASE_URL` and `JWT_SECRET` are in `.env` (local) and in Render's settings, never in GitHub. |
| **No internal details in errors** | Server errors only say `"Internal server error"`. The details go to the server log. |
| **Same login error** | Wrong email and wrong password give the same message. |

---

## 10. Validation rules

| Field | Rule | Error message |
|---|---|---|
| `name` | Text, 2–50 characters (spaces at the ends are removed) | `"Name must be at least 2 characters"` / `"Name must be at most 50 characters"` |
| `email` | A valid email. Saved in lowercase. | `"Email is not valid"` |
| `phone` | 10–15 digits, may start with `+`. No spaces or dashes. | `"Phone must be 10-15 digits (a leading + is allowed)"` |
| `password` | At least 6 characters | `"Password must be at least 6 characters"` |
| Missing field | Register needs all four | e.g. `"Name is required"` |
| Update body | At least one field | `"Send at least one field: name, email, phone or password"` |
| Bad JSON | The body is not valid JSON | `"Invalid JSON body"` |

Only the **first** problem is reported, so fix it and try again.

✅ Valid phones: `03001234567`, `+923001234567`
❌ Invalid phones: `0300-1234567`, `0300 1234567`, `12345`

---

## 11. Status codes cheat sheet

| Code | Name | In this API it means |
|---|---|---|
| 200 | OK | It worked |
| 201 | Created | Account created (register) |
| 400 | Bad Request | Invalid input, invalid id or bad JSON |
| 401 | Unauthorized | No / bad / expired token, or wrong email/password at login |
| 403 | Forbidden | Trying to change another student's account |
| 404 | Not Found | Student or URL does not exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Something broke on the server (should not happen) |

---

## 12. Rate limiting

### Current status: **not included**

This API **does not have rate limiting yet**. Any client can send as many requests as it wants.

### What is rate limiting?

Rate limiting means: **"each user (IP address) may make only N requests in a period of time."** If they send more, the server answers:

```
429 Too Many Requests
{ "message": "Too many requests, please try again later" }
```

### Why it matters

| Without rate limiting | Risk |
|---|---|
| Login can be tried millions of times | Someone can guess passwords ("brute force") |
| Register can be called non-stop | The database fills with fake accounts |
| Any endpoint can be flooded | The free server slows down for everyone |

Bcrypt makes each password check slow, which helps a little, but it is not a real limit.

### How it could be added later

1. Install the package: `npm install express-rate-limit`
2. In `src/app.js`, add limits, for example:
   - `/api/auth/*` (login, register): **10 requests per 15 minutes** per IP
   - everything else: **100 requests per 15 minutes** per IP
3. Make the 429 response use the same `{ "message": "..." }` format.
4. Behind Render, set `app.set('trust proxy', 1)` so the real user IP is used.
5. In the Android app, show the `message` when the status is `429`.

---

## 13. Using the API from Android

**Base URLs**

| Where | Base URL |
|---|---|
| Live (real phone or emulator) | `https://student-api-qiv4.onrender.com/` |
| Local server + Android emulator | `http://10.0.2.2:3000/` |

**Tips**

- Set the **timeout to 60 seconds** (the free server may be waking up).
- After login, **save the token** (e.g. in DataStore or SharedPreferences).
- Add `Authorization: Bearer <token>` to protected requests (an OkHttp Interceptor is a good place).
- If any request returns **401**, delete the token and go to the login screen.
- Show `message` from the error JSON to the user.

**Retrofit example (Kotlin)**

```kotlin
interface StudentApi {
    @POST("api/auth/register") suspend fun register(@Body body: RegisterRequest): RegisterResponse
    @POST("api/auth/login")    suspend fun login(@Body body: LoginRequest): LoginResponse
    @GET("api/students")       suspend fun getStudents(): List<Student>
    @GET("api/students/me")    suspend fun me(@Header("Authorization") auth: String): Student
    @GET("api/students/{id}")  suspend fun getStudent(@Path("id") id: Int): Student
    @PUT("api/students/{id}")  suspend fun update(@Header("Authorization") auth: String,
                                                  @Path("id") id: Int,
                                                  @Body body: UpdateRequest): Student
    @DELETE("api/students/{id}") suspend fun delete(@Header("Authorization") auth: String,
                                                    @Path("id") id: Int): MessageResponse
}

data class Student(val id: Int, val name: String, val email: String, val phone: String, val createdAt: String)
data class LoginRequest(val email: String, val password: String)
data class LoginResponse(val token: String, val student: Student)
// Call like: api.me("Bearer $token")
```

---

## 14. Running the project on your computer

**You need:** Node.js 20+, and a PostgreSQL database (a free Neon database works).

```bash
npm install                 # install packages
cp .env.example .env        # create your .env, then fill in the values
npm run dev                 # start with auto-restart → http://localhost:3000
```

**Environment variables**

| Name | Required | Meaning |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string (from Neon → Connect) |
| `JWT_SECRET` | Yes | Long random text used to sign tokens. Make one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | No | Default `3000`. Render sets it automatically. |

The `students` table is **created automatically** when the server starts (`src/config/initDb.js`).

**Deploying:** the GitHub repo is connected to Render. Every push to the `main` branch redeploys automatically. Secrets are set in Render → *Environment*.

---

## 15. Code map: where to change what

| File | What is inside | Change it when you want to… |
|---|---|---|
| `server.js` | Loads `.env`, creates the table, starts the server | change startup steps |
| `src/app.js` | Middleware, routes, 404, error handler | add middleware (e.g. rate limit) or a new route group |
| `src/config/db.js` | Database connection pool | change database settings |
| `src/config/initDb.js` | `CREATE TABLE` | add a column to the table |
| `src/routes/*.js` | URL → controller list | add a new endpoint |
| `src/middleware/auth.js` | Token check | change how tokens are read |
| `src/middleware/errorHandler.js` | Turns errors into `{ message }` | handle a new kind of error |
| `src/controllers/*.js` | The logic of each endpoint | change what an endpoint does |
| `src/validators/studentValidators.js` | zod rules | change input rules |
| `src/repositories/studentRepository.js` | All SQL | change or add queries |
| `src/utils/httpError.js` | Helper: `httpError(404, '...')` | (rarely) |

### Example: add a new field "city"

1. **Database:** in `initDb.js` add the column. Because the table already exists, also run once on Neon:
   `ALTER TABLE students ADD COLUMN city TEXT;`
2. **Repository:** add `city` to `PUBLIC_COLUMNS`, `toStudent()`, `create()` and the `columns` map in `update()`.
3. **Validator:** add a `city` rule to `registerSchema` and `updateSchema`.
4. **Controllers:** pass `city` in `register` and `update`.
5. **Test** with curl, update the README and this guide, then push.

### Golden rules for changing code

- SQL only in the **repository**, always with `$1, $2…` parameters.
- Never return `password_hash`. Always use `toStudent()`.
- Throw errors with `httpError(status, message)`; don't send responses from deep code.
- Keep `/me` **above** `/:id` in `studentRoutes.js`.
- Never commit `.env`.

---

## 16. Known limits

| Limit | Explanation |
|---|---|
| Server sleeps | Free Render plan: first request after ~15 min idle takes ~50 s. |
| No rate limit | See section 12. |
| Student list is public | `GET /api/students` shows every student's name, email and phone to anyone. Fine for a class project, but a real app should protect it. |
| Tokens cannot be cancelled | A token works until it expires (7 days), even after a password change. |
| No logout endpoint | The app logs out by deleting its token. |
| No "forgot password" | Not included. |
| No pagination | The list returns all students at once. Fine for small numbers. |

---

## 17. Frequently asked questions

**Why do I get 401 on `/api/students/me`?**
Check the header is exactly `Authorization: Bearer <token>` (with a space after `Bearer`), and the token is not older than 7 days. Log in again to get a new one.

**Why 403 when updating?**
You can only update **your own** id. Use the `id` from the login response or from `/me`.

**Why is my first request so slow?**
The free server was sleeping. Wait up to about 50 seconds; later requests are fast.

**Why does `/api/students/me` not return "Invalid student id"?**
The `/me` route is checked **before** `/:id`, so `me` is never treated as an id.

**Can I see the password in the database?**
No. Only a bcrypt hash is stored, and it cannot be turned back into the password.

**I changed my email to uppercase, why is it lowercase?**
All emails are saved in lowercase so `Ali@Gmail.com` and `ali@gmail.com` count as the same account.
