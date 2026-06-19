export default function ResultView({ result, topic, onRetry, onNewTopic }) {
  const pct = Math.round((result.score / result.total) * 100);

  let message = "Keep practicing — you'll get there!";
  if (pct === 100) message = "Perfect score! You're a master of this topic.";
  else if (pct >= 80) message = "Excellent work! You really know your stuff.";
  else if (pct >= 50) message = "Good effort — a little more brushing up will help.";

  return (
    <div className="card">
      <div className="result-wrap">
        <div className="score-ring" style={{ "--pct": pct }}>
          <span>{pct}%</span>
        </div>
        <h3>
          {result.score} / {result.total} correct on "{topic}"
        </h3>
        <p style={{ color: "var(--muted)" }}>{message}</p>

        <div className="result-actions">
          <button className="secondary-btn" onClick={onRetry}>
            Retry Topic
          </button>
          <button className="primary-btn" onClick={onNewTopic}>
            New Topic
          </button>
        </div>
      </div>
    </div>
  );
}
