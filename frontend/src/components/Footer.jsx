export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-badges">
        <span className="footer-badge">🔒 Secure — API key never leaves the server</span>
        <span className="footer-badge">⚡ Fast — Groq LPU inference</span>
        <span className="footer-badge">🎯 Accurate — prompt-engineered MCQs</span>
      </div>
      <div>
        Built with <span className="heart">♥</span> using React · Python (Flask) · Groq AI
      </div>
      <div className="footer-links">
        <a href="https://github.com/your-username/quizforge" target="_blank" rel="noreferrer">
          GitHub
        </a>
        · QuizForge {new Date().getFullYear()}
      </div>
    </footer>
  );
}
