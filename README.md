# QuizForge

AI-Powered Knowledge Brush-Up Quiz — enter any topic, get an instant 5-option multiple-choice quiz.

**Stack:** React (Vite) frontend · Python (Flask) backend · Groq AI · fully animated UI.

## ✨ Features

- **Topic-aware quiz generation** — type any subject (history, coding, science…) and Groq generates tailored MCQs in seconds.
- **Secure by design** — the Groq API key lives only in the backend's `.env`. It is never sent to, or visible in, the browser.
- **5 options per question**, one correct answer, with a contextual explanation revealed after you answer.
- **Configurable** — choose 5–15 questions and Beginner / Intermediate / Advanced difficulty.
- **Fully animated UI** — animated header, gradient text, glowing background, animated question/option transitions, correct/wrong feedback, animated score ring, animated footer.

## 📁 Project Structure

```
quizforge/
├── backend/                 # Python Flask API
│   ├── app.py                # /api/generate-quiz route, calls Groq
│   ├── requirements.txt
│   ├── .env.example
│   └── Procfile               # for Render/Heroku-style deploys
├── frontend/                 # React (Vite) app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── TopicForm.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── QuizView.jsx
│   │   │   └── ResultView.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── .env.example
├── .gitignore
├── README.md
└── DEPLOYMENT.md
```

## 🔑 How the API key stays secret

The browser **never** talks to Groq directly. The React frontend calls your own backend
(`POST /api/generate-quiz`); the Flask backend reads `GROQ_API_KEY` from `backend/.env`
(loaded via `python-dotenv`) and makes the Groq call server-side. The key is never
included in any response sent back to the browser, and `.env` is excluded from git
via `.gitignore`.

## 🚀 Local Setup

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and paste your Groq API key (get one free at https://console.groq.com/keys)

python app.py
# API now running at http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env   # leave VITE_API_URL empty for local dev
npm run dev
# App running at http://localhost:5173
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`, so the
frontend and backend talk to each other automatically in development.

## 🧪 API Reference

### `POST /api/generate-quiz`

**Request body**

```json
{
  "topic": "Photosynthesis",
  "numQuestions": 5,
  "difficulty": "Beginner"
}
```

**Response**

```json
{
  "topic": "Photosynthesis",
  "difficulty": "Beginner",
  "questions": [
    {
      "question": "What pigment is primarily responsible for capturing light in photosynthesis?",
      "options": ["Carotene", "Chlorophyll", "Melanin", "Anthocyanin", "Xanthophyll"],
      "correctIndex": 1,
      "explanation": "Chlorophyll absorbs red and blue light and reflects green, giving plants their color."
    }
  ]
}
```

### `GET /api/health`

Returns `{ "status": "ok" }` — useful for uptime checks.

## 🛠️ Tech Stack

| Layer      | Technology                                  |
|------------|----------------------------------------------|
| Frontend   | React 18 + Vite, vanilla CSS animations       |
| Backend    | Python 3 + Flask + Flask-CORS                 |
| AI Engine  | Groq API (e.g. `llama-3.3-70b-versatile`)     |
| Security   | `python-dotenv` + `.gitignore`                |
| Deploy     | Render (backend) + Netlify (frontend)         |

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full deployment instructions.

## 📄 License

MIT — built for learning and knowledge brush-up. Have fun forging quizzes!
