// GET /api/setup  — creates tables & seeds data (idempotent, safe to run multiple times)
import { getDb, CORS, ok, err } from './_db.js';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  try {
    const sql = getDb();

    // Create tables
    await sql`
      CREATE TABLE IF NOT EXISTS faculty (
        id        TEXT PRIMARY KEY,
        name      TEXT NOT NULL,
        dept      TEXT NOT NULL,
        desig     TEXT NOT NULL,
        mobile    TEXT NOT NULL,
        email     TEXT NOT NULL,
        area      TEXT NOT NULL,
        pass      TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id    TEXT PRIMARY KEY,
        role  TEXT NOT NULL,
        pass  TEXT NOT NULL,
        name  TEXT NOT NULL
      )
    `;

    // Seed faculty (skip if already present)
    const existing = await sql`SELECT COUNT(*) as c FROM faculty`;
    if (parseInt(existing[0].c) === 0) {
      await sql`
        INSERT INTO faculty (id, name, dept, desig, mobile, email, area, pass) VALUES
        ('CSE001','Dr. Arjun Mehta','Computer Science & Engineering','Professor','9876543210','arjun.mehta@zhcet.ac.in','Machine Learning, Deep Learning','pass1234'),
        ('CSE002','Dr. Priya Sharma','Computer Science & Engineering','Associate Professor','9123456789','priya.sharma@zhcet.ac.in','Database Systems, Data Mining','pass1234'),
        ('ECE001','Dr. Ravi Kumar','Electronics & Communication','Professor','9871234560','ravi.kumar@zhcet.ac.in','VLSI Design, Embedded Systems','pass1234'),
        ('ECE002','Ms. Nazia Siddiqui','Electronics & Communication','Assistant Professor','9456789012','nazia.siddiqui@zhcet.ac.in','Signal Processing, IoT','pass1234'),
        ('EE001','Dr. Mohd Farid','Electrical Engineering','Professor','9345678901','mohd.farid@zhcet.ac.in','Power Systems, Renewable Energy','pass1234'),
        ('ME001','Dr. Sunita Gupta','Mechanical Engineering','Associate Professor','9234567890','sunita.gupta@zhcet.ac.in','Thermodynamics, Fluid Mechanics','pass1234'),
        ('MATH001','Dr. Salma Khan','Mathematics','Professor','9012345678','salma.khan@zhcet.ac.in','Algebra, Numerical Methods','pass1234'),
        ('CSE003','Mr. Vivek Rao','Computer Science & Engineering','Assistant Professor','9901234567','vivek.rao@zhcet.ac.in','Operating Systems, Computer Networks','pass1234')
      `;
    }

    // Seed users
    const uexisting = await sql`SELECT COUNT(*) as c FROM users`;
    if (parseInt(uexisting[0].c) === 0) {
      await sql`
        INSERT INTO users (id, role, pass, name) VALUES
        ('admin',   'admin',   'admin123', 'Administrator'),
        ('student', 'student', 'student',  'Student User')
      `;
    }

    const fcount = await sql`SELECT COUNT(*) as c FROM faculty`;
    return ok({ message: 'Database ready', faculty_count: parseInt(fcount[0].c) });
  } catch (e) {
    return err('Setup failed: ' + e.message, 500);
  }
};
