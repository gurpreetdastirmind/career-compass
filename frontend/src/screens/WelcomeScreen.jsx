import { useState } from 'react';

const STREAM_META = {
  medical:    { icon: '🩺', desc: 'Biology, healthcare & life sciences' },
  nonmedical: { icon: '⚙️', desc: 'Engineering, computing & maths' },
  commerce:   { icon: '📈', desc: 'Business, finance & economics' },
  humanities: { icon: '🎨', desc: 'Arts, law & social sciences' },
  other:      { icon: '🧭', desc: 'Still exploring — show me options' }
};

export default function WelcomeScreen({ questionnaire, profile, onStart }) {
  const [stream, setStream] = useState(profile.stream || '');
  const [subjects, setSubjects] = useState(profile.subjects || []);

  const availableSubjects = stream
    ? questionnaire.subjects.filter(s => s.streamId === stream || stream === 'other')
    : [];

  const toggleSubject = (id) => {
    setSubjects(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < 3 ? [...prev, id] : prev
    );
  };

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <span className="hero-eyebrow">Class XII · Career Exploration</span>
        <h1>Discover pathways that fit your interests</h1>
        <p className="hero-sub">
          Answer 8 short questions and explore three personalised career
          pathways with starting skills, study routes, and a 30-day plan.
        </p>
        <div className="hero-pills">
          <span>⏱ 2–3 minutes</span>
          <span>🔒 No name or phone required</span>
          <span>🧭 3 tailored pathways</span>
        </div>
      </div>

      {/* Stream selector */}
      <div className="card">
        <div className="card-head">
          <div>
            <h2>Choose your academic stream</h2>
            <p className="muted">This shapes study-route context. You won’t be filtered out.</p>
          </div>
          <span className="step-chip">Step 1 of 2</span>
        </div>

        <div className="stream-grid">
          {questionnaire.streams.map(s => {
            const meta = STREAM_META[s.id] || { icon: '✨', desc: '' };
            const selected = stream === s.id;
            return (
              <button
                key={s.id}
                type="button"
                className={`stream-card ${selected ? 'selected' : ''}`}
                onClick={() => { setStream(s.id); setSubjects([]); }}
              >
                <span className="stream-icon">{meta.icon}</span>
                <span className="stream-info">
                  <strong>{s.label}</strong>
                  <small>{meta.desc}</small>
                </span>
                {selected && <span className="stream-check">✓</span>}
              </button>
            );
          })}
        </div>

        {stream && availableSubjects.length > 0 && (
          <div className="subjects-block">
            <div className="card-head" style={{ marginTop: 8 }}>
              <div>
                <h3>Favourite subjects <span className="optional">(optional, up to 3)</span></h3>
                <p className="muted">Used as light context alongside your survey answers.</p>
              </div>
            </div>
            <div className="option-grid">
              {availableSubjects.map(s => (
                <button
                  key={s.id}
                  type="button"
                  className={`option ${subjects.includes(s.id) ? 'selected' : ''}`}
                  onClick={() => toggleSubject(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="row">
          <span className="muted">
            {stream ? 'Stream selected. Ready when you are.' : 'Select a stream to continue.'}
          </span>
          <div className="spacer" />
          <button
            className="btn btn-lg"
            disabled={!stream}
            onClick={() => onStart(stream, subjects)}
          >
            Start exploration →
          </button>
        </div>
      </div>

      <div className="disclaimer">
        These are exploratory suggestions based on your stated interests, not a
        validated aptitude test. Verify admission requirements and discuss
        options with a counsellor.
      </div>
    </div>
  );
}