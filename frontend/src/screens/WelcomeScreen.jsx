import { useState } from 'react';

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
      <h1>Explore possibilities after Class XII</h1>
      <p className="muted">
        No name or contact details required. Your answers stay on this device.
      </p>

      <div className="card">
        <h2>Choose your academic stream</h2>
        <div className="option-grid">
          {questionnaire.streams.map(s => (
            <button
              key={s.id}
              className={`option ${stream === s.id ? 'selected' : ''}`}
              onClick={() => { setStream(s.id); setSubjects([]); }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {stream && availableSubjects.length > 0 && (
          <>
            <h3>Favourite subjects (optional, up to 3)</h3>
            <div className="option-grid">
              {availableSubjects.map(s => (
                <button
                  key={s.id}
                  className={`option ${subjects.includes(s.id) ? 'selected' : ''}`}
                  onClick={() => toggleSubject(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="row">
          <div className="spacer" />
          <button
            className="btn"
            disabled={!stream}
            onClick={() => onStart(stream, subjects)}
          >
            Start exploration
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