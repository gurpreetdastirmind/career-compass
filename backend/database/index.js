import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('⚠️  DATABASE_URL not set — DB queries will fail. Set it in .env or Render env vars.');
}

export const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production' || connectionString?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : false
});

export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

export default { pool, query };