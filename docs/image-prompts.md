# Image Prompts for ChatGPT

How to use: open ChatGPT, paste **one prompt at a time**, and download the image.
Generate them in this order. Each prompt is complete on its own.

**Tip:** if a label comes out misspelled, reply: *"Same image, but fix the text: it must say exactly '…'"*.

---

## Prompt 1: System architecture (the big picture)

```
Create a clean, modern technical architecture diagram, flat vector style, white background, landscape 16:9.
Use a calm palette: navy blue (#1E3A5F) for boxes' borders and text, light blue (#E8F1FB) box fills, one green (#2E8B57) accent for arrows. Rounded rectangles, thin lines, sans-serif font, no 3D, no people, no shadows.

Show three boxes from left to right, connected by arrows in both directions:

Box 1 (left) with a simple smartphone icon. Title: "Android App". Subtitle: "Client".
Box 2 (middle) with a simple server icon. Title: "Student API". Lines inside: "Node.js + Express 5", "Hosted on Render (Singapore)".
Box 3 (right) with a simple database cylinder icon. Title: "PostgreSQL Database". Subtitle: "Hosted on Neon (Singapore)".

Arrow between Box 1 and Box 2 labeled: "HTTPS + JSON".
Arrow between Box 2 and Box 3 labeled: "SQL over SSL".

Title at the top: "Student API – System Architecture".
All text must be spelled exactly as written above. Keep it simple and readable for students.
```

---

## Prompt 2: Code layers (how a request travels inside the server)

```
Create a clean vertical flowchart, flat vector style, white background, portrait 3:4.
Palette: navy blue (#1E3A5F) text and borders, light blue (#E8F1FB) fills, green (#2E8B57) arrows, red (#C0392B) only for error arrows. Rounded rectangles, sans-serif font, no 3D, no people.

Title at the top: "How a Request Travels Through the Code".

Draw 7 boxes stacked top to bottom, connected by green downward arrows:
1. "Request from App"
2. "app.js" with small text "CORS · read JSON · log request"
3. "Routes" with small text "which code handles this URL?"
4. "Auth Middleware" with small text "is the token valid? (protected routes only)"
5. "Controller" with small text "logic: check id, check owner"
6. "Validator (zod)" with small text "is the input valid?"
7. "Repository" with small text "SQL queries only"
Then a database cylinder: "PostgreSQL (Neon)".
Then a final box: "JSON Response".

Add two red arrows going to the right side:
- From "Auth Middleware" to a red-bordered box: "401 Unauthorized".
- From "Validator (zod)" to a red-bordered box: "400 Bad Request".

At the bottom, a small grey note: "Any error → Error Handler → { \"message\": \"...\" }".
All text must be spelled exactly as written.
```

---

## Prompt 3: Register flow

```
Create a clean sequence diagram, flat vector style, white background, landscape 16:9.
Palette: navy blue (#1E3A5F), light blue (#E8F1FB) fills, green (#2E8B57) for success arrows, red (#C0392B) for error notes. Sans-serif font, no 3D, no people.

Title: "Register Flow – POST /api/auth/register".

Three vertical lanes with headers: "Android App", "Student API", "Database".

Steps as numbered horizontal arrows, top to bottom:
1. Android App → Student API: "Send name, email, phone, password"
2. Student API (self note): "Validate input with zod" — side red note: "invalid → 400"
3. Student API → Database: "Is this email already used?" — side red note: "yes → 409 Email already registered"
4. Student API (self note): "Hash password with bcrypt (10 rounds)"
5. Student API → Database: "INSERT new student"
6. Database → Student API: "New student row"
7. Student API → Android App: "201 Registered successfully + student (no password)"

All text must be spelled exactly as written. Clear, simple, readable.
```

---

## Prompt 4: Login and JWT flow

```
Create a clean sequence diagram, flat vector style, white background, landscape 16:9.
Palette: navy blue (#1E3A5F), light blue (#E8F1FB) fills, green (#2E8B57) success arrows, gold (#D4A017) for the token icon, red (#C0392B) for error notes. Sans-serif font, no 3D, no people.

Title: "Login Flow – How the JWT Token Is Created".

Three vertical lanes with headers: "Android App", "Student API", "Database".

Steps as numbered arrows, top to bottom:
1. Android App → Student API: "POST /api/auth/login (email, password)"
2. Student API → Database: "Find student by email"
3. Database → Student API: "Student row + password hash"
4. Student API (self note): "bcrypt.compare(password, hash)" — side red note: "no match → 401 Invalid email or password"
5. Student API (self note, with a small gold key/ticket icon): "Sign JWT { id } with JWT_SECRET, expires in 7 days"
6. Student API → Android App: "200 { token, student }"
7. Android App (self note, with a small phone storage icon): "Save token on the phone"

All text must be spelled exactly as written.
```

---

## Prompt 5: Protected request (using the token)

```
Create a clean flowchart, flat vector style, white background, landscape 16:9.
Palette: navy blue (#1E3A5F), light blue (#E8F1FB) fills, green (#2E8B57) for "yes" paths, red (#C0392B) for "no" paths and error boxes, gold (#D4A017) token icon. Sans-serif font, no 3D, no people.

Title: "Protected Request – PUT /api/students/:id".

Start box (left): "App sends request with header: Authorization: Bearer <token>" (with small gold ticket icon).

Then decision diamonds in a row, left to right, connected by green "yes" arrows:
1. "Token present and valid? (signature + not expired)" — red "no" arrow down to box "401 Unauthorized"
2. "Is :id a valid number?" — red "no" arrow down to box "400 Invalid student id"
3. "Does the student exist?" — red "no" arrow down to box "404 Student not found"
4. "Is :id the logged-in student?" — red "no" arrow down to box "403 You can only change your own account"
5. "Is the new data valid?" — red "no" arrow down to box "400 / 409"

Final green box (right): "200 Updated student".

All text must be spelled exactly as written.
```

---

## Prompt 6: What is inside a JWT

```
Create a clean educational infographic, flat vector style, white background, landscape 16:9.
Palette: three colors for three parts: red (#C0392B), purple (#7B3FA0), blue (#1F6FB2); navy (#1E3A5F) text. Sans-serif font, no 3D, no people.

Title: "What Is Inside a JWT Token?".

At the top, one long token string split into three colored parts separated by dots:
red "eyJhbGciOiJIUzI1NiJ9" . purple "eyJpZCI6MSwiZXhwIjoxN30" . blue "SflKxwRJSMeKKF2QT4fw"

Below, three colored cards, each linked to its part:
Card 1 (red) "HEADER" — "{ alg: HS256, typ: JWT }" — small text: "How it is signed"
Card 2 (purple) "PAYLOAD" — "{ id: 1, iat: ..., exp: ... }" — small text: "Student id + created time + expiry (7 days)"
Card 3 (blue) "SIGNATURE" — small text: "Made with the server's secret key. If anyone changes the payload, the signature breaks → 401"

Bottom yellow warning strip: "The payload can be read by anyone. Never put passwords in a token."
All text must be spelled exactly as written.
```

---

## Prompt 7 (optional): Database table

```
Create a clean database table diagram (ER style), flat vector style, white background, square 1:1.
Palette: navy header (#1E3A5F) with white text, light blue (#E8F1FB) rows, sans-serif font, no 3D.

Title above: "Database Table: students".

One table card with header "students" and these rows (column name on the left, type on the right):
"id" — "SERIAL · PRIMARY KEY" (with a small key icon)
"name" — "TEXT · NOT NULL"
"email" — "TEXT · UNIQUE · NOT NULL"
"phone" — "TEXT · NOT NULL"
"password_hash" — "TEXT · NOT NULL" (with a small lock icon)
"created_at" — "TIMESTAMPTZ · default now()"
"updated_at" — "TIMESTAMPTZ · default now()"

Small note below the card: "Emails are stored in lowercase. password_hash is never sent to the app."
All text must be spelled exactly as written.
```
