import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
const data = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'data', 'career-data.json'), 'utf8')
);

async function main() {
  console.log('Dropping + recreating tables…');
  await pool.query(schema);

  await pool.query('INSERT INTO meta (key, value) VALUES ($1, $2)', ['version', data.version]);

  for (const s of data.streams) {
    await pool.query('INSERT INTO streams (id, label) VALUES ($1, $2)', [s.id, s.label]);
  }

  for (const s of data.subjects) {
    await pool.query(
      'INSERT INTO subjects (id, label, stream_id) VALUES ($1, $2, $3)',
      [s.id, s.label, s.streamId]
    );
  }

  for (let i = 0; i < data.questions.length; i++) {
    const q = data.questions[i];
    await pool.query(
      `INSERT INTO questions (id, position, prompt, max_select, scored, options_json)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [q.id, i, q.prompt, q.maxSelect, !!q.scored, JSON.stringify(q.options)]
    );
  }

  for (const c of data.careers) {
    await pool.query(
      `INSERT INTO careers (
        id, title, domain, interest_weights_json, skills_json,
        education_routes_json, eligibility_note, starter_project,
        roadmap_json, sources_json, reviewed_on
      ) VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7,$8,$9::jsonb,$10::jsonb,$11)`,
      [
        c.id, c.title, c.domain,
        JSON.stringify(c.interestWeights),
        JSON.stringify(c.skills),
        JSON.stringify(c.educationRoutes),
        c.eligibilityNote,
        c.starterProject,
        JSON.stringify(c.roadmap),
        JSON.stringify(c.sources),
        c.reviewedOn
      ]
    );
  }

  console.log(
    `✅ Seeded Neon DB v${data.version}: ` +
    `${data.streams.length} streams, ${data.subjects.length} subjects, ` +
    `${data.questions.length} questions, ${data.careers.length} careers.`
  );
  await pool.end();
}

main().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});