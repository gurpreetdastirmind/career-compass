export default function DetailScreen({ career, onBack, onRestart }) {
  const title = career.title;
  const skills = career.skills || [];
  const routes = career.educationRoutes || [];
  const roadmap = career.roadmap || [];

  return (
    <div>
      <button className="btn btn-ghost" onClick={onBack}>← Back to results</button>

      <div className="card">
        <h1>{title}</h1>
        <p className="muted">
          {career.domain} · match {Math.round((career.score || 0) * 100)}%
        </p>

        {career.reasons?.length > 0 && (
          <>
            <h3>Why explore {title}?</h3>
            <ul>
              {career.reasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </>
        )}

        <h3>Skills to build</h3>
        <p>{skills.map((s, i) => <span key={i} className="tag">{s}</span>)}</p>

        <h3>Education routes</h3>
        <ul>
          {routes.map((r, i) => <li key={i}>{r}</li>)}
        </ul>

        {career.eligibilityNote && (
          <p className="muted">{career.eligibilityNote}</p>
        )}

        {career.starterProject && (
          <>
            <h3>Starter project</h3>
            <p>{career.starterProject}</p>
          </>
        )}

        {roadmap.length > 0 && (
          <>
            <h3>30-day starter plan</h3>
            <ul>
              {roadmap.map((step, i) => <li key={i}>{step}</li>)}
            </ul>
          </>
        )}
      </div>

      <div className="disclaimer">
        These are exploratory suggestions based on your stated interests, not a
        validated aptitude test. Verify admission requirements and discuss
        options with a counsellor.
      </div>

      <div className="row">
        <button className="btn btn-ghost" onClick={() => window.print()}>
          Save / print
        </button>
        <div className="spacer" />
        <button className="btn" onClick={onRestart}>New student</button>
      </div>
    </div>
  );
}