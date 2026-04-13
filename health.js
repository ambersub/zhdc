// GET /api/health
import { getDb, CORS, ok, err } from './_db.js';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  try {
    const sql = getDb();
    await sql`SELECT 1`;
    return ok({ status: 'ok', postgres: 'connected' });
  } catch (e) {
    return { statusCode: 200, headers: CORS, body: JSON.stringify({ status: 'ok', postgres: 'disconnected', detail: e.message }) };
  }
};
