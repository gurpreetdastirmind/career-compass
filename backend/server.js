import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import questionnaireRoutes from './routes/questionnaireRoutes.js';
import recommendRoutes from './routes/recommendRoutes.js';
import { getGeminiStatus } from './services/geminiAdvisor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

// Allow local dev + Render frontend
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, true); // permissive for local demo
  },
  credentials: true
}));

app.get('/api/csrf-token', (req, res) => res.json({ token: 'local-demo' }));

app.use('/api/questionnaire', questionnaireRoutes);
app.use('/api/recommend', recommendRoutes);

app.get('/api/health', async (req, res) => {
  const g = await getGeminiStatus();
  res.json({
    ok: true,
    gemini: g.enabled ? 'enabled' : 'disabled (static fallback)',
    model: g.enabled ? g.model : null,
    error: g.enabled ? null : g.lastError
  });
});

// Serve React build in production (single-service deploy)
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), err => {
    if (err) next();
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'server_error' });
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`✅ Career Compass API on port ${PORT}`);
  const g = await getGeminiStatus();
  console.log(`   Gemini: ${g.enabled ? `ENABLED (${g.model})` : `DISABLED (${g.lastError || 'no key'})`}`);
});