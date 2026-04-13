# ZHCET Faculty DB — Netlify + PostgreSQL

Plain HTML frontend · Netlify Functions (serverless) · Neon PostgreSQL (free tier)

---

## Stack

| Layer    | Tech                                              |
|----------|---------------------------------------------------|
| Frontend | Plain HTML/CSS/JS — no framework, no build step   |
| Backend  | Netlify Functions (serverless Node.js)            |
| Database | [Neon](https://neon.tech) — serverless PostgreSQL |

---

## Deploy in 5 steps

### Step 1 — Get a free Neon database

1. Go to [neon.tech](https://neon.tech) and sign up (free)
2. Create a new project → name it `zhcet`
3. Copy the **Connection string** — it looks like:
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2 — Push to GitHub

```bash
git init
git add .
git commit -m "ZHCET Faculty DB"
git remote add origin https://github.com/YOUR_USERNAME/zhcet-faculty
git push -u origin main
```

### Step 3 — Deploy on Netlify

1. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**
2. Connect your GitHub repo
3. Build settings are auto-detected from `netlify.toml`:
   - **Publish directory**: `.`
   - **Functions directory**: `netlify/functions`
4. Click **Deploy site**

### Step 4 — Add environment variable

In Netlify dashboard:
- Go to **Site settings → Environment variables**
- Add variable:
  ```
  Key:   DATABASE_URL
  Value: postgresql://user:password@ep-xxx...neon.tech/neondb?sslmode=require
  ```
- **Redeploy** the site (Deploys → Trigger deploy)

### Step 5 — Initialize the database

Visit this URL once to create tables and seed data:
```
https://YOUR-SITE.netlify.app/api/setup
```

You should see:
```json
{ "message": "Database ready", "faculty_count": 8 }
```

**Your app is now live at `https://YOUR-SITE.netlify.app`** 🎉

---

## Local Development

```bash
npm install
# Create .env file with your DATABASE_URL
echo "DATABASE_URL=postgresql://..." > .env
npx netlify dev
```

Open `http://localhost:8888`

---

## Project Structure

```
zhcet-netlify/
├── index.html                    ← frontend (static)
├── netlify.toml                  ← Netlify config + redirects
├── package.json
├── README.md
└── netlify/
    └── functions/
        ├── _db.js                ← shared Neon client
        ├── health.js             → GET  /api/health
        ├── setup.js              → GET  /api/setup      (run once)
        ├── login.js              → POST /api/login
        └── faculty.js            → GET/POST/PUT/DELETE /api/faculty
```

## API Endpoints

| Method   | Path                  | Description           |
|----------|-----------------------|-----------------------|
| GET      | /api/health           | DB connectivity check |
| GET      | /api/setup            | Create tables + seed  |
| POST     | /api/login            | Authenticate user     |
| GET      | /api/faculty          | List all faculty      |
| POST     | /api/faculty          | Add faculty member    |
| PUT      | /api/faculty/:id      | Update faculty        |
| DELETE   | /api/faculty/:id      | Delete faculty        |

---

## Demo Credentials

| Role    | ID      | Password  |
|---------|---------|-----------|
| Admin   | admin   | admin123  |
| Faculty | CSE001  | pass1234  |
| Student | student | student   |

---

## Offline / Demo Mode

If `DATABASE_URL` is not set or unreachable, the app automatically falls back to
in-memory demo data. A banner on the login page indicates the current mode.
