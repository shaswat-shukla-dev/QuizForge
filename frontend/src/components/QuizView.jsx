import { useState } from "react";

const LETTERS = ["A", "B", "C", "D", "E"];

export default function QuizView({ quiz, onFinish }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const isLast = index === total - 1;

  const handleSelect = (optIndex) => {
    if (selected !== null) return;
    setSelected(optIndex);
    const isCorrect = optIndex === question.correctIndex;
    if (isCorrect) setScore((s) => s + 1);
    setAnswers((a) => [...a, { question: question.question, isCorrect }]);
  };

  const handleNext = () => {
    if (isLast) {
      onFinish({ score, total, answers });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="card">
      <div className="quiz-progress">
        <span>{quiz.topic}</span>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
        <span>
          {index + 1}/{total}
        </span>
      </div>

      <h3 className="question-text" key={index}>
        {question.question}
      </h3>

      {question.options.map((opt, i) => {
        let cls = "option-btn";
        if (selected !== null) {
          if (i === question.correctIndex) cls += " correct";
          else if (i === selected) cls += " wrong";
        }
        return (
          <button
            key={i}
            className={cls}
            disabled={selected !== null}
            onClick={() => handleSelect(i)}
          >
            <span className="opt-letter">{LETTERS[i]}</span>
            {opt}
          </button>
        );
      })}

      {selected !== null && (
        <div className="explanation-box">
          <strong>{selected === question.correctIndex ? "Correct! " : "Not quite. "}</strong>
          {question.explanation}
        </div>
      )}

      {selected !== null && (
        <button className="primary-btn next-btn" onClick={handleNext}>
          {isLast ? "See Results" : "Next Question"}
        </button>
      )}
    </div>
  );
}
