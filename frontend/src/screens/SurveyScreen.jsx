import { useState } from 'react';
import ProgressBar from '../components/ProgressBar.jsx';

export default function SurveyScreen({
  questionnaire, initialAnswers, onBack, onSubmit, loading, error
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers || {});
  const questions = questionnaire.questions;
  const q = questions[index];
  const isLast = index === questions.length - 1;

  const toggle = (optId) => {
    const current = answers[q.id] || [];
    let next;
    if (current.includes(optId)) {
      next = current.filter(x => x !== optId);
    } else {
      if (current.length >= q.maxSelect) return;
      next = [...current, optId];
    }
    setAnswers({ ...answers, [q.id]: next });
  };

  const handleSkip = () => {
    const next = { ...answers };
    delete next[q.id];
    setAnswers(next);
    if (isLast) submit(next);
    else setIndex(index + 1);
  };

  const handleNext = () => {
    if (isLast) onSubmit(answers);
    else setIndex(index + 1);
  };

  return (
    <div>
      <h2>Interest assessment</h2>
      <p className="muted">
        Question {index + 1} / {questions.length}
      </p>
      <ProgressBar current={index + 1} total={questions.length} />

      <div className="card">
        <h3>{q.prompt}</h3>
        <div className="option-grid">
          {q.options.map(o => (
            <button
              key={o.id}
              className={`option ${(answers[q.id] || []).includes(o.id) ? 'selected' : ''}`}
              onClick={() => toggle(o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="muted">
          Selected {(answers[q.id] || []).length} / {q.maxSelect}
        </p>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        <div className="row">
          <button className="btn btn-ghost" onClick={onBack} disabled={loading}>
            Back to start
          </button>
          <button className="btn btn-ghost" onClick={handleSkip} disabled={loading}>
            Skip
          </button>
          <div className="spacer" />
          {index > 0 && (
            <button
              className="btn btn-ghost"
              onClick={() => setIndex(index - 1)}
              disabled={loading}
            >
              Previous
            </button>
          )}
          <button className="btn" onClick={handleNext} disabled={loading}>
            {loading ? 'Scoring…' : isLast ? 'See results' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}