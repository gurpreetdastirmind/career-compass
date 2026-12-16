export const DIMENSIONS = [
  'analysis', 'technology', 'research',
  'business', 'creativity', 'people'
];

export function computeInterestScores(questions, answers) {
  const num = Object.fromEntries(DIMENSIONS.map(d => [d, 0]));
  const den = Object.fromEntries(DIMENSIONS.map(d => [d, 0]));

  for (const q of questions) {
    if (!q.scored) continue;
    const selected = answers[q.id] || [];
    if (selected.length === 0) continue;
    const chosen = q.options.filter(o => selected.includes(o.id));
    if (chosen.length === 0) continue;

    for (const d of DIMENSIONS) {
      const v = chosen.reduce((s, o) => s + (o.weights?.[d] ?? 0), 0) / chosen.length;
      const m = Math.max(...q.options.map(o => o.weights?.[d] ?? 0));
      num[d] += v;
      den[d] += m;
    }
  }

  return Object.fromEntries(
    DIMENSIONS.map(d => [d, den[d] > 0 ? num[d] / den[d] : 0])
  );
}

export function scoreCareer(interest, career) {
  const w = career.interestWeights || {};
  const dims = Object.keys(w);
  const total = dims.reduce((s, d) => s + w[d], 0);
  if (total === 0) return 0;
  return dims.reduce((s, d) => s + interest[d] * w[d], 0) / total;
}

export function substantiveCount(questions, answers) {
  return questions.filter(q =>
    q.scored && (answers[q.id] || []).some(id => {
      const opt = q.options.find(o => o.id === id);
      return opt && !opt.neutral;
    })
  ).length;
}

export function localRecommend(questions, careers, answers) {
  const interest = computeInterestScores(questions, answers);
  const ranked = careers
    .map(c => ({ career: c, score: scoreCareer(interest, c) }))
    .sort((a, b) => b.score - a.score || a.career.id.localeCompare(b.career.id));

  const picked = [];
  const seenDomains = new Set();
  for (const r of ranked) {
    if (picked.length === 3) break;
    if (!seenDomains.has(r.career.domain)) {
      picked.push(r);
      seenDomains.add(r.career.domain);
    }
  }
  for (const r of ranked) {
    if (picked.length === 3) break;
    if (!picked.includes(r)) picked.push(r);
  }

  return {
    interestScores: Object.fromEntries(
      Object.entries(interest).map(([k, v]) => [k, Math.round(v * 100)])
    ),
    recommendations: picked.map(r => ({
      careerId: r.career.id,
      title: r.career.title,
      domain: r.career.domain,
      score: Number(r.score.toFixed(3)),
      skills: r.career.skills,
      educationRoutes: r.career.educationRoutes,
      eligibilityNote: r.career.eligibilityNote,
      starterProject: r.career.starterProject,
      roadmap: r.career.roadmap,
      reasons: []
    }))
  };
}