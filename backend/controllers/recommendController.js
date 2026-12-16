import { pool } from '../database/index.js';
import { enrichWithGemini } from '../services/geminiAdvisor.js';

const DIMENSIONS = ['analysis', 'technology', 'research', 'business', 'creativity', 'people'];

function computeInterestScores(questions, answers) {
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
  return Object.fromEntries(DIMENSIONS.map(d => [d, den[d] > 0 ? num[d] / den[d] : 0]));
}

function scoreCareer(interest, career) {
  const w = career.interestWeights || {};
  const dims = Object.keys(w);
  const total = dims.reduce((s, d) => s + w[d], 0);
  if (total === 0) return 0;
  return dims.reduce((s, d) => s + interest[d] * w[d], 0) / total;
}

function substantiveAnswerCount(questions, answers) {
  return questions.filter(q =>
    q.scored && (answers[q.id] || []).some(id => {
      const opt = q.options.find(o => o.id === id);
      return opt && !opt.neutral;
    })
  ).length;
}

function buildReasons(questions, answers, career) {
  const dims = Object.keys(career.interestWeights || {});
  const out = [];
  for (const q of questions) {
    if (!q.scored) continue;
    for (const id of (answers[q.id] || [])) {
      const opt = q.options.find(o => o.id === id);
      if (!opt) continue;
      const shared = dims.filter(d => (opt.weights?.[d] ?? 0) > 0);
      if (shared.length) out.push(`You chose "${opt.label}" — relevant to ${shared.join(', ')}`);
      if (out.length >= 3) return out;
    }
  }
  return out;
}

function rowToCareer(row) {
  return {
    id: row.id,
    title: row.title,
    domain: row.domain,
    interestWeights: row.interest_weights_json,
    skills: row.skills_json,
    educationRoutes: row.education_routes_json,
    eligibilityNote: row.eligibility_note,
    starterProject: row.starter_project,
    roadmap: row.roadmap_json
  };
}

export async function recommend(req, res) {
  try {
    const { version, stream, answers = {} } = req.body || {};

    const versionRow = (await pool.query("SELECT value FROM meta WHERE key='version'")).rows[0];
    const currentVersion = versionRow?.value ?? '1.0';
    if (version !== currentVersion) {
      return res.status(400).json({ error: 'dataset_version_mismatch' });
    }
    const validStreams = (await pool.query('SELECT id FROM streams')).rows.map(r => r.id);
    if (!validStreams.includes(stream)) {
      return res.status(400).json({ error: 'invalid_stream' });
    }

    const questions = (await pool.query('SELECT * FROM questions ORDER BY position')).rows
      .map(q => ({
        id: q.id, prompt: q.prompt, maxSelect: q.max_select,
        scored: !!q.scored, options: q.options_json
      }));

    for (const [qid, picks] of Object.entries(answers)) {
      const q = questions.find(x => x.id === qid);
      if (!q) return res.status(400).json({ error: `unknown_question:${qid}` });
      if (!Array.isArray(picks)) return res.status(400).json({ error: `answers_must_be_arrays:${qid}` });
      if (picks.length > q.maxSelect) return res.status(400).json({ error: `too_many:${qid}` });
      if (new Set(picks).size !== picks.length) return res.status(400).json({ error: `duplicate:${qid}` });
      for (const p of picks) {
        if (!q.options.some(o => o.id === p)) {
          return res.status(400).json({ error: `unknown_option:${qid}:${p}` });
        }
      }
    }

    if (substantiveAnswerCount(questions, answers) < 5) {
      const careers = (await pool.query('SELECT * FROM careers')).rows.map(rowToCareer);
      return res.json({
        version: currentVersion,
        status: 'insufficient',
        interestScores: null,
        exploration: careers.slice(0, 6),
        disclaimer: 'Exploration only — answer more questions for tailored suggestions.',
        source: 'rules'
      });
    }

    const careers = (await pool.query('SELECT * FROM careers')).rows.map(rowToCareer);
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

    const interestScores = Object.fromEntries(
      Object.entries(interest).map(([k, v]) => [k, Math.round(v * 100)])
    );

    let recommendations = picked.map(r => ({
      careerId: r.career.id,
      title: r.career.title,
      domain: r.career.domain,
      score: Number(r.score.toFixed(3)),
      skills: r.career.skills,
      educationRoutes: r.career.educationRoutes,
      eligibilityNote: r.career.eligibilityNote,
      starterProject: r.career.starterProject,
      roadmap: r.career.roadmap,
      reasons: buildReasons(questions, answers, r.career)
    }));

    let source = 'rules';

    const gemini = await enrichWithGemini({ interestScores, recommendations, stream });
    if (gemini) {
      const byId = Object.fromEntries(gemini.map(g => [g.careerId, g]));
      recommendations = recommendations.map(r => {
        const g = byId[r.careerId];
        if (!g) return r;
        return {
          ...r,
          reasons: g.reasons.length ? g.reasons : r.reasons,
          roadmap: g.roadmap.length ? g.roadmap : r.roadmap
        };
      });
      source = 'rules+gemini';
    }

    return res.json({
      version: currentVersion,
      status: 'ok',
      interestScores,
      recommendations,
      disclaimer: 'These are exploratory suggestions based on your stated interests, not a validated aptitude test. Verify admission requirements and discuss options with a counsellor.',
      source
    });
  } catch (err) {
    console.error('recommend error:', err);
    res.status(500).json({ error: 'server_error' });
  }
}