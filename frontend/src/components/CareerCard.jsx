export default function CareerCard({ career, index = 0, onExplore }) {
  const num = String(index + 1).padStart(2, '0');
  const matchPct = Math.round((career.score || 0) * 100);

  return (
    <div className="career-card">
      <div className="career-card-top">
        <div>
          <span className="career-number">{num}</span>
          <h3>{career.title}</h3>
          <div className="meta">{career.domain}</div>
        </div>
        {career.score > 0 && (
          <span className="match-pill">{matchPct}% match</span>
        )}
      </div>

      {career.reasons?.length > 0 && (
        <ul className="reasons">
          {career.reasons.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      )}

      <div>
        <button className="btn" onClick={() => onExplore(career)}>
          Explore details →
        </button>
      </div>
    </div>
  );
}