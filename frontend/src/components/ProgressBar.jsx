export default function ProgressBar({ current, total }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="progress" aria-label={`Progress ${pct}%`}>
      <div className="progress-bar" style={{ width: `${pct}%` }} />
    </div>
  );
}