import { useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import TopicForm from "./components/TopicForm.jsx";
import Loading from "./components/Loading.jsx";
import QuizView from "./components/QuizView.jsx";
import ResultView from "./components/ResultView.jsx";

// In dev, Vite proxies /api -> http://localhost:5000 (see vite.config.js).
// In production, set VITE_API_URL to your deployed backend's base URL.
const API_BASE = import.meta.env.VITE_API_URL || "";

const STAGE = {
  FORM: "form",
  LOADING: "loading",
  QUIZ: "quiz",
  RESULT: "result",
};

export default function App() {
  const [stage, setStage] = useState(STAGE.FORM);
  const [quiz, setQuiz] = useState(null);
  const [lastParams, setLastParams] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const generateQuiz = async (params) => {
    setError("");
    setStage(STAGE.LOADING);
    setLastParams(params);
    try {
      const res = await fetch(`${API_BASE}/api/generate-quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong generating your quiz.");
      }
      const data = await res.json();
      setQuiz(data);
      setStage(STAGE.QUIZ);
    } catch (err) {
      setError(err.message || "Network error — is the backend running?");
      setStage(STAGE.FORM);
    }
  };

  const handleFinish = (res) => {
    setResult(res);
    setStage(STAGE.RESULT);
  };

  const handleRetry = () => generateQuiz(lastParams);
  const handleNewTopic = () => {
    setQuiz(null);
    setResult(null);
    setStage(STAGE.FORM);
  };

  return (
    <div className="app-shell">
      <div className="bg-glow">
        <span />
        <span />
        <span />
      </div>

      <Header />

      <main className="main-content">
        {stage === STAGE.FORM && (
          <TopicForm onSubmit={generateQuiz} loading={false} error={error} />
        )}
        {stage === STAGE.LOADING && <Loading topic={lastParams?.topic} />}
        {stage === STAGE.QUIZ && quiz && <QuizView quiz={quiz} onFinish={handleFinish} />}
        {stage === STAGE.RESULT && result && (
          <ResultView
            result={result}
            topic={quiz.topic}
            onRetry={handleRetry}
            onNewTopic={handleNewTopic}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
