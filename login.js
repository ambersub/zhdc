// POST /api/login
import { getDb, CORS, ok, err } from './_db.js';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  if (event.httpMethod !== 'POST') return err('Method not allowed', 405);
  try {
    const { id, pass, role } = JSON.parse(event.body || '{}');
    if (!id || !pass || !role) return err('Missing fields');
    const sql = getDb();

    if (role === 'faculty') {
      const rows = await sql`SELECT id, name, pass FROM faculty WHERE id = ${id}`;
      if (!rows.length || rows[0].pass !== pass) return err('Invalid faculty credentials', 401);
      return ok({ user: { id: rows[0].id, name: rows[0].name, role: 'faculty' } });
    } else {
      const rows = await sql`SELECT id, name, role FROM users WHERE id = ${id} AND pass = ${pass} AND role = ${role}`;
      if (!rows.length) return err('Invalid credentials', 401);
      return ok({ user: { id: rows[0].id, name: rows[0].name, role: rows[0].role } });
    }
  } catch (e) {
    return err(e.message, 500);
  }
};
