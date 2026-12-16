import { pool } from '../database/index.js';

export async function getQuestionnaire(req, res) {
  try {
    const versionRow = (await pool.query("SELECT value FROM meta WHERE key='version'")).rows[0];
    const qRows = (await pool.query('SELECT * FROM questions ORDER BY position')).rows;
    const questions = qRows.map(q => ({
      id: q.id,
      prompt: q.prompt,
      maxSelect: q.max_select,
      scored: !!q.scored,
      options: q.options_json
    }));
    const streams = (await pool.query('SELECT * FROM streams')).rows;
    const subjects = (await pool.query('SELECT * FROM subjects')).rows
      .map(s => ({ id: s.id, label: s.label, streamId: s.stream_id }));

    res.json({
      version: versionRow?.value ?? '1.0',
      questions,
      streams,
      subjects
    });
  } catch (err) {
    console.error('getQuestionnaire error:', err);
    res.status(500).json({ error: 'server_error' });
  }
}