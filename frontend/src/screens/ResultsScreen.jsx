import CareerCard from '../components/CareerCard.jsx';

const DIM_LABEL = {
  analysis: 'Analysis',
  technology: 'Technology',
  research: 'Research',
  business: 'Business',
  creativity: 'Creative',
  people: 'Helping'
};

export default function ResultsScreen({ result, onExplore, onRestart }) {
  const scores = result.interestScores || {};

  return (
    <div>
      <h1>Your interest profile</h1>
      <p className="muted">
        Interest match, not an aptitude or eligibility score.
      </p>

      {result.interestScores && (
        <div className="card">
          <h2>Your interests</h2>
          {Object.entries(scores).map(([dim, val]) => (
            <div key={dim} className="bar-row">
              <div className="bar-label">{DIM_LABEL[dim] || dim}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.min(100, val)}%` }} />
              </div>
              <div className="bar-value">{val}</div>
            </div>
          ))}
        </div>
      )}

      {result.status === 'insufficient' && (
        <div className="card">
          <h2>Not enough answers yet</h2>
          <p className="muted">
            Answer at least 5 questions to see tailored recommendations.
            Here are some general paths to explore:
          </p>
        </div>
      )}

      {result.status === 'ok' && (
        <div>
          <h2>Explore these 3 pathways</h2>
          {result.recommendations.map((c, i) => (
            <CareerCard
              key={c.careerId}
              index={i}
              career={c}
              onExplore={onExplore}
            />
          ))}
        </div>
      )}

      {result.status === 'insufficient' && result.exploration?.length > 0 && (
        <div>
          <h2>General exploration options</h2>
          {result.exploration.map((c, i) => (
            <CareerCard
              key={c.id}
              index={i}
              career={{ ...c, careerId: c.id, score: 0, reasons: [] }}
              onExplore={onExplore}
            />
          ))}
        </div>
      )}

      <div className="disclaimer">
        {result.disclaimer ||
          'These are exploratory suggestions based on your stated interests, not a validated aptitude test. Verify admission requirements and discuss options with a counsellor.'}
      </div>

      <div className="row">
        <div className="spacer" />
        <button className="btn btn-ghost" onClick={onRestart}>
          New student
        </button>
      </div>
    </div>
  );
}