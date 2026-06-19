# Deployment Guide

QuizForge deploys as two independent services: a Python backend and a static React frontend.
You can also run both together on a single VPS.

---

## Option A — Render (backend) + Netlify (frontend) — recommended

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/quizforge.git
git push -u origin main
```

`.env` files are excluded via `.gitignore` — your Groq key will **not** be pushed.

### 2. Deploy the backend on Render

1. Go to [render.com](https://render.com) → **New** → **Web Service**.
2. Connect your GitHub repo, set **Root Directory** to `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn app:app`
5. Add environment variables (Render dashboard → Environment):
   - `GROQ_API_KEY` = your real Groq key
   - `GROQ_MODEL` = `llama-3.3-70b-versatile`
   - `ALLOWED_ORIGIN` = your Netlify URL (set this after step 3, e.g. `https://quizforge.netlify.app`)
6. Deploy. Note the resulting URL, e.g. `https://quizforge-backend.onrender.com`.

### 3. Deploy the frontend on Netlify

1. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**.
2. Connect your repo, set **Base directory** to `frontend`.
3. Build command: `npm run build`
4. Publish directory: `frontend/dist`
5. Add environment variable:
   - `VITE_API_URL` = `https://quizforge-backend.onrender.com` (your Render URL from step 2)
6. Deploy. Netlify gives you a URL like `https://quizforge.netlify.app`.
7. Go back to Render and set `ALLOWED_ORIGIN` to this Netlify URL, then redeploy the backend.

That's it — your frontend calls your backend, which calls Groq with the key hidden server-side.

---

## Option B — Single VPS (both frontend + backend together)

Useful for a quick demo on a DigitalOcean droplet, EC2, etc.

```bash
# On the server
git clone https://github.com/your-username/quizforge.git
cd quizforge

# Backend
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in GROQ_API_KEY
cd ..

# Build the frontend
cd frontend
npm install
npm run build           # outputs frontend/dist
cd ..
```

Then either:

- **Serve the built frontend from Flask** by adding a static route in `app.py`
  pointing at `frontend/dist`, or
- Run Flask (`gunicorn app:app -b 0.0.0.0:5000`) behind **nginx**, with nginx
  serving `frontend/dist` as static files and reverse-proxying `/api/*` to
  `127.0.0.1:5000`.

Use `pm2`, `systemd`, or a `gunicorn` + `supervisor` setup to keep the backend
running, and a process manager / cron-based restart for resilience.

---

## Environment Variable Summary

### Backend (`backend/.env`)

| Variable          | Required | Example                              |
|-------------------|----------|----------------------------------------|
| `GROQ_API_KEY`    | Yes      | `gsk_...`                              |
| `GROQ_MODEL`      | No       | `llama-3.3-70b-versatile`              |
| `PORT`            | No       | `5000`                                 |
| `ALLOWED_ORIGIN`  | Recommended | `https://quizforge.netlify.app`     |
| `FLASK_DEBUG`     | No       | `false`                                |

### Frontend (`frontend/.env`)

| Variable        | Required | Example                                   |
|-----------------|----------|---------------------------------------------|
| `VITE_API_URL`  | In production | `https://quizforge-backend.onrender.com` |

---

## Security Checklist

- [ ] `backend/.env` is **not** committed (verify with `git status`).
- [ ] `GROQ_API_KEY` is only set as a server-side environment variable on Render (or your host).
- [ ] `ALLOWED_ORIGIN` is locked to your real frontend domain in production (avoid `*`).
- [ ] Frontend never references `GROQ_API_KEY` anywhere — it only calls your own `/api/generate-quiz`.
