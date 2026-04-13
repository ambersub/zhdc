// /api/faculty        GET  — list all
// /api/faculty        POST — create
// /api/faculty/:id    PUT  — update
// /api/faculty/:id    DELETE — remove
//
// Netlify routes everything through this one file via path param

import { getDb, CORS, ok, err } from './_db.js';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

  const sql = getDb();
  // Extract optional :id from path  e.g. /.netlify/functions/faculty/CSE001
  const pathParts = (event.path || '').split('/').filter(Boolean);
  const facultyId = pathParts[pathParts.length - 1] !== 'faculty' ? pathParts[pathParts.length - 1] : null;

  try {
    // GET all
    if (event.httpMethod === 'GET' && !facultyId) {
      const rows = await sql`SELECT id, name, dept, desig, mobile, email, area, pass FROM faculty ORDER BY id`;
      return ok(rows);
    }

    // POST — create
    if (event.httpMethod === 'POST') {
      const { id, name, dept, desig, mobile, email, area, pass } = JSON.parse(event.body || '{}');
      if (!id || !name || !dept || !desig || !mobile || !email || !area || !pass)
        return err('All fields are required');
      const exists = await sql`SELECT id FROM faculty WHERE id = ${id.toUpperCase()}`;
      if (exists.length) return err('Faculty ID already exists');
      await sql`
        INSERT INTO faculty (id, name, dept, desig, mobile, email, area, pass)
        VALUES (${id.toUpperCase()}, ${name}, ${dept}, ${desig}, ${mobile}, ${email}, ${area}, ${pass})
      `;
      return ok({ ok: true, id: id.toUpperCase() }, 201);
    }

    // PUT — update
    if (event.httpMethod === 'PUT' && facultyId) {
      const fields = JSON.parse(event.body || '{}');
      const allowed = ['name','dept','desig','mobile','email','area','pass'];
      for (const key of allowed) {
        if (fields[key] !== undefined) {
          await sql`UPDATE faculty SET ${sql(key)} = ${fields[key]} WHERE id = ${facultyId}`;
        }
      }
      return ok({ ok: true });
    }

    // DELETE
    if (event.httpMethod === 'DELETE' && facultyId) {
      await sql`DELETE FROM faculty WHERE id = ${facultyId}`;
      return ok({ ok: true });
    }

    return err('Not found', 404);
  } catch (e) {
    return err(e.message, 500);
  }
};
