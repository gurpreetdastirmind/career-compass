export default function CareerCard({ career, onExplore }) {
  return (
    <div className="career-card">
      <div className="meta">
        {career.domain} · match {(career.score * 100).toFixed(0)}%
      </div>
      <h3>{career.title}</h3>
      {career.reasons?.length > 0 && (
        <ul className="reasons">
          {career.reasons.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      )}
      <button className="btn" onClick={() => onExplore(career)}>Explore details</button>
    </div>
  );
}