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
  const selected = answers[q.id] || [];

  const toggle = (optId) => {
    let next;
    if (selected.includes(optId)) {
      next = selected.filter(x => x !== optId);
    } else {
      if (selected.length >= q.maxSelect) return;
      next = [...selected, optId];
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

  const submit = (ans) => onSubmit(ans);

  return (
    <div>
      <div className="survey-top">
        <div>
          <span className="hero-eyebrow">Interest assessment</span>
          <h2>Question {index + 1} of {questions.length}</h2>
        </div>
        <span className="choice-chip">
          Select up to {q.maxSelect}
        </span>
      </div>

      <ProgressBar current={index + 1} total={questions.length} />

      <div className="card question-card">
        <h3 className="question-prompt">{q.prompt}</h3>

        <div className="option-grid">
          {q.options.map(o => {
            const active = selected.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                className={`option ${active ? 'selected' : ''}`}
                onClick={() => toggle(o.id)}
              >
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>

        <div className="selection-meta">
          <span>{selected.length} selected</span>
          <span>·</span>
          <span>up to {q.maxSelect}</span>
          {q.scored === false && <span className="roadmap-note">· used only to tailor your roadmap</span>}
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="row">
          <button className="btn btn-ghost" onClick={onBack} disabled={loading}>
            ← Start over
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
            {loading ? 'Scoring…' : isLast ? 'See my pathways →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}