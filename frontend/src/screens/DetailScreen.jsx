export default function DetailScreen({ career, onBack, onRestart }) {
  const skills = career.skills || [];
  const routes = career.educationRoutes || [];
  const roadmap = career.roadmap || [];
  const matchPct = Math.round((career.score || 0) * 100);

  return (
    <div>
      <button className="btn btn-ghost" onClick={onBack}>← Back to results</button>

      <div className="card detail-hero">
        <div className="career-card-top">
          <div>
            <span className="hero-eyebrow">{career.domain} pathway</span>
            <h1>{career.title}</h1>
          </div>
          {career.score > 0 && (
            <span className="match-pill">{matchPct}% interest match</span>
          )}
        </div>

        {career.reasons?.length > 0 && (
          <div className="section-block">
            <h3>Why explore {career.title}?</h3>
            <ul className="reasons">
              {career.reasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        )}

        <div className="section-block">
          <h3>Skills to build</h3>
          <div>
            {skills.map((s, i) => <span key={i} className="tag">{s}</span>)}
          </div>
        </div>

        <div className="section-block">
          <h3>Education routes</h3>
          <ul className="route-list">
            {routes.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
          {career.eligibilityNote && (
            <p className="muted" style={{ marginTop: 8 }}>{career.eligibilityNote}</p>
          )}
        </div>

        {career.starterProject && (
          <div className="section-block">
            <h3>Starter project</h3>
            <div className="project-box">{career.starterProject}</div>
          </div>
        )}

        {roadmap.length > 0 && (
          <div className="section-block">
            <h3>30-day starter plan</h3>
            <ol className="roadmap-list">
              {roadmap.map((step, i) => (
                <li key={i}>
                  <span className="week-badge">Week {i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div className="disclaimer">
        These are exploratory suggestions based on your stated interests, not a
        validated aptitude test. Verify admission requirements and discuss
        options with a counsellor.
      </div>

      <div className="row">
        <button className="btn btn-ghost" onClick={() => window.print()}>
          🖨 Save / print report
        </button>
        <div className="spacer" />
        <button className="btn" onClick={onRestart}>New student</button>
      </div>
    </div>
  );
}