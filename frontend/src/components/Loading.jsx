export default function Loading({ topic }) {
  return (
    <div className="card">
      <div className="loading-wrap">
        <div className="spinner" />
        <p>Generating your "{topic}" quiz with Groq AI…</p>
      </div>
    </div>
  );
}
