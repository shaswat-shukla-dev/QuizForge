import { useState } from "react";

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

export default function TopicForm({ onSubmit, loading, error }) {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("Beginner");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    onSubmit({ topic: topic.trim(), numQuestions, difficulty });
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="topic">What do you want to brush up on?</label>
        <input
          id="topic"
          className="topic-input"
          placeholder="e.g. React Hooks, World War II, Photosynthesis…"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          autoFocus
        />
      </div>

      <div className="field">
        <label>Difficulty</label>
        <div className="pill-row">
          {DIFFICULTIES.map((d) => (
            <button
              type="button"
              key={d}
              className={`pill ${difficulty === d ? "active" : ""}`}
              onClick={() => setDifficulty(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Number of questions</label>
        <div className="slider-row">
          <input
            type="range"
            min={5}
            max={15}
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
          />
          <span className="slider-value">{numQuestions}</span>
        </div>
      </div>

      <button className="primary-btn" type="submit" disabled={loading || !topic.trim()}>
        {loading ? "Forging your quiz…" : "Generate Quiz"}
      </button>

      {error && <p className="error-msg">{error}</p>}
    </form>
  );
}
