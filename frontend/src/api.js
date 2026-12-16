import { localRecommend, substantiveCount } from './scoring.js';

const API_BASE = import.meta.env.VITE_API_BASE || 'https://career-compass-r3qy.onrender.com';   // '' = same-origin

let cachedQuestionnaire = null;

export async function fetchQuestionnaire() {
  if (cachedQuestionnaire) return cachedQuestionnaire;
  const res = await fetch(`${API_BASE}/api/questionnaire`);
  if (!res.ok) throw new Error('Failed to load questionnaire');
  cachedQuestionnaire = await res.json();
  return cachedQuestionnaire;
}

async function fetchCsrfToken() {
  const res = await fetch(`${API_BASE}/api/csrf-token`, { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to get CSRF token');
  const { token } = await res.json();
  return token;
}

export async function getRecommendations(payload) {
  try {
    const token = await fetchCsrfToken();
    const res = await fetch(`${API_BASE}/api/recommend`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch (err) {
    console.warn('API failed, using local fallback:', err);
    const q = cachedQuestionnaire;
    if (!q) throw new Error('No cached questionnaire for offline fallback');
    if (!q.careers) {
      return {
        version: q.version,
        status: 'insufficient',
        interestScores: null,
        exploration: [],
        disclaimer: 'Offline mode — connect to server to see tailored results.',
        source: 'local-fallback'
      };
    }
    const local = localRecommend(q.questions, q.careers, payload.answers);
    return {
      version: q.version,
      status: substantiveCount(q.questions, payload.answers) < 5 ? 'insufficient' : 'ok',
      ...local,
      disclaimer: 'These are exploratory suggestions based on your stated interests, not a validated aptitude test. Verify admission requirements and discuss options with a counsellor.',
      source: 'local-fallback'
    };
  }
}