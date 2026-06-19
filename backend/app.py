"""
QuizForge Backend
------------------
Flask REST API that generates AI-powered quizzes using the Groq API.
The Groq API key is read from the server-side .env file and is NEVER
sent to, or exposed in, the browser/frontend.
"""

import os
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
PORT = int(os.getenv("PORT", 5000))
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "*")

if not GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is not set. Copy backend/.env.example to backend/.env "
        "and add your Groq API key."
    )

client = Groq(api_key=GROQ_API_KEY)

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ALLOWED_ORIGIN}})


def build_prompt(topic: str, num_questions: int, difficulty: str) -> str:
    return f"""You are QuizForge, an expert quiz-question generator.

Generate exactly {num_questions} multiple-choice questions about the topic: "{topic}".
Difficulty level: {difficulty}.

Rules:
- Each question must have EXACTLY 5 answer options.
- Exactly one option must be correct.
- Include a short, friendly explanation (1-2 sentences) of why the correct answer is correct.
- Questions must be factually accurate and clearly worded.
- Do not repeat questions or options.
- Respond with ONLY valid JSON, no markdown fences, no preamble, no commentary.

JSON schema:
{{
  "topic": "string",
  "difficulty": "string",
  "questions": [
    {{
      "question": "string",
      "options": ["string", "string", "string", "string", "string"],
      "correctIndex": 0,
      "explanation": "string"
    }}
  ]
}}
"""


def extract_json(text: str) -> dict:
    """Strip markdown fences / stray text and parse the first JSON object found."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?", "", text).strip()
    text = re.sub(r"```$", "", text).strip()
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError("No JSON object found in model response")
    return json.loads(match.group(0))


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "quizforge-backend"})


@app.route("/api/generate-quiz", methods=["POST"])
def generate_quiz():
    data = request.get_json(silent=True) or {}
    topic = (data.get("topic") or "").strip()
    num_questions = int(data.get("numQuestions", 5))
    difficulty = (data.get("difficulty") or "Beginner").strip()

    if not topic:
        return jsonify({"error": "A topic is required."}), 400
    num_questions = max(5, min(15, num_questions))
    if difficulty not in ("Beginner", "Intermediate", "Advanced"):
        difficulty = "Beginner"

    try:
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "You are a precise JSON-only quiz generation engine.",
                },
                {"role": "user", "content": build_prompt(topic, num_questions, difficulty)},
            ],
            temperature=0.6,
            max_tokens=4000,
        )
        raw = completion.choices[0].message.content
        quiz = extract_json(raw)

        # Basic shape validation
        if "questions" not in quiz or not isinstance(quiz["questions"], list):
            raise ValueError("Malformed quiz response")
        for q in quiz["questions"]:
            if len(q.get("options", [])) != 5:
                raise ValueError("Each question must have exactly 5 options")

        quiz["topic"] = quiz.get("topic", topic)
        quiz["difficulty"] = quiz.get("difficulty", difficulty)
        return jsonify(quiz)

    except Exception as exc:  # noqa: BLE001
        app.logger.error("Quiz generation failed: %s", exc)
        return jsonify({"error": "Failed to generate quiz. Please try again."}), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT, debug=os.getenv("FLASK_DEBUG", "false") == "true")
