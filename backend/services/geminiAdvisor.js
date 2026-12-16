import { GoogleGenerativeAI } from '@google/generative-ai';

const TIMEOUT_MS = 5000;
let client = null;
let modelName = null;
let model = null;
let lastError = null;

async function detectBestModel(key) {
  // Ask Google which models this specific key is allowed to use
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Model list failed (${res.status}): ${text}`);
  }
  const data = await res.json();

  // Filter to text-capable generateContent models only
  const models = (data.models || []).filter(m => {
    if (!m.supportedGenerationMethods?.includes('generateContent')) return false;
    const name = m.name.toLowerCase();

    // Exclude non-text / special-purpose models
    if (name.includes('tts')) return false;
    if (name.includes('audio')) return false;
    if (name.includes('image')) return false;
    if (name.includes('embedding')) return false;
    if (name.includes('imagen')) return false;
    if (name.includes('veo')) return false;
    if (name.includes('live')) return false;
    if (name.includes('vision')) return false; // keep only text-first
    return true;
  });

  if (models.length === 0) {
    throw new Error('No text generateContent models available for this API key.');
  }

  // Priority order: latest alias → 2.5 flash → 2.5 pro → 2.0 flash → any flash → first
  const findByName = (substr) =>
    models.find(m => m.name.toLowerCase().includes(substr));

  const preferred =
    findByName('gemini-flash-latest') ||
    findByName('gemini-2.5-flash') ||
    findByName('gemini-2.5-pro') ||
    findByName('gemini-2.0-flash') ||
    findByName('flash') ||
    models[0];

  // Strip "models/" prefix
  return preferred.name.replace(/^models\//, '');
}

async function ensureClient() {
  if (client && model) return true;
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.trim() === '' || key.startsWith('your_')) return false;

  try {
    client = new GoogleGenerativeAI(key.trim());

    // Use .env override if provided, otherwise auto-detect
    if (process.env.GEMINI_MODEL && process.env.GEMINI_MODEL.trim() !== '') {
      modelName = process.env.GEMINI_MODEL.trim();
    } else {
      modelName = await detectBestModel(key.trim());
      console.log(`🤖 Auto-detected Gemini model: ${modelName}`);
    }

    model = client.getGenerativeModel({ model: modelName });
    return true;
  } catch (err) {
    lastError = err.message;
    console.warn('Gemini init failed:', err.message);
    return false;
  }
}

export async function isGeminiEnabled() {
  return await ensureClient();
}

export async function getGeminiStatus() {
  const enabled = await ensureClient();
  return {
    enabled,
    model: modelName,
    lastError
  };
}

export async function enrichWithGemini({ interestScores, recommendations, stream }) {
  if (!(await ensureClient())) return null;

  const payload = {
    stream,
    interests: interestScores,
    careers: recommendations.map(r => ({
      careerId: r.careerId,
      title: r.title,
      domain: r.domain,
      score: r.score,
      currentReasons: r.reasons,
      skills: r.skills,
      starterProject: r.starterProject,
      roadmap: r.roadmap
    }))
  };

  const prompt = `You are helping a Class XII student in India explore career pathways.
Rewrite the "reasons" and "roadmap" fields in friendly, age-appropriate language.

STRICT RULES:
- Do NOT change rankings, career IDs, or scores.
- Do NOT add admission requirements, salary numbers, entrance exam names, or college names.
- Do NOT invent new careers. Only rewrite the three provided.
- Reasons must reference the student's stated interests.
- Roadmap: keep exactly 4 weekly steps, beginner-friendly, practical.
- Return ONLY valid JSON:
{
  "recommendations": [
    { "careerId": "string", "reasons": ["string","string","string"], "roadmap": ["string","string","string","string"] }
  ]
}

Input:
${JSON.stringify(payload, null, 2)}`;

  try {
    const result = await Promise.race([
      model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 800,
          responseMimeType: 'application/json'
        }
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('gemini_timeout')), TIMEOUT_MS)
      )
    ]);

    const text = result.response.text();
    const parsed = JSON.parse(text);

    if (!parsed || !Array.isArray(parsed.recommendations)) return null;

    const validIds = new Set(recommendations.map(r => r.careerId));
    const cleaned = [];
    for (const item of parsed.recommendations) {
      if (!item || !validIds.has(item.careerId)) continue;
      if (!Array.isArray(item.reasons) || !Array.isArray(item.roadmap)) continue;
      cleaned.push({
        careerId: item.careerId,
        reasons: item.reasons.filter(x => typeof x === 'string').slice(0, 3),
        roadmap: item.roadmap.filter(x => typeof x === 'string').slice(0, 4)
      });
    }
    return cleaned.length > 0 ? cleaned : null;
  } catch (err) {
    lastError = err.message;
    console.warn('Gemini enrichment skipped (using static):', err.message);
    return null;
  }
}