import crypto from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;

let pool;
let tableReadyPromise;

function getPool() {
  const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;

  if (!connectionString) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

async function ensureTable(db) {
  if (!tableReadyPromise) {
    tableReadyPromise = db
      .query(`
        CREATE TABLE IF NOT EXISTS hr_submissions (
          id TEXT PRIMARY KEY,
          participant_name TEXT NOT NULL,
          company_name TEXT NOT NULL,
          email TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL DEFAULT '',
          industry TEXT NOT NULL DEFAULT '',
          employee_range TEXT NOT NULL DEFAULT '',
          total_points INTEGER NOT NULL DEFAULT 0,
          score_percent INTEGER NOT NULL DEFAULT 0,
          maturity_level TEXT NOT NULL DEFAULT '',
          biggest_opportunity TEXT NOT NULL DEFAULT '',
          pillar_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
          answers JSONB NOT NULL DEFAULT '{}'::jsonb,
          consultation_requested BOOLEAN NOT NULL DEFAULT FALSE,
          consultation_message TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
      .catch((err) => {
        tableReadyPromise = null;
        throw err;
      });
  }
  return tableReadyPromise;
}

function isAdminAuthorized(req) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return { ok: false, reason: 'missing_env' };

  const provided =
    req.headers['x-admin-password'] ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : '');

  if (!provided || typeof provided !== 'string') {
    return { ok: false, reason: 'unauthorized' };
  }

  const hashA = crypto.createHash('sha256').update(expected).digest();
  const hashB = crypto.createHash('sha256').update(provided).digest();
  const match = crypto.timingSafeEqual(hashA, hashB);

  return match ? { ok: true } : { ok: false, reason: 'unauthorized' };
}

function cleanStr(val, maxLen = 250) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const db = getPool();
  if (!db) {
    return res.status(503).json({
      error:
        'Database is not configured yet. Add DATABASE_URL (Neon or Supabase Postgres) in Vercel Project Settings → Environment Variables.',
      code: 'DATABASE_NOT_CONFIGURED',
    });
  }

  try {
    await ensureTable(db);
  } catch (err) {
    console.error('Database init error:', err);
    return res.status(500).json({
      error: 'Could not connect to database. Please check DATABASE_URL.',
    });
  }

  // POST /api/submissions — Save a completed participant assessment
  if (req.method === 'POST') {
    try {
      const body =
        typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

      const companyInfo = body.companyInfo || {};
      const results = body.results || {};
      const answers =
        body.answers && typeof body.answers === 'object' ? body.answers : {};

      const participantName = cleanStr(companyInfo.participantName, 160);
      const companyName = cleanStr(companyInfo.companyName, 160);

      if (!participantName || !companyName) {
        return res
          .status(400)
          .json({ error: 'Participant name and company name are required.' });
      }

      const existingId = cleanStr(body.id, 80);
      const id = existingId || crypto.randomUUID();
      const email = cleanStr(companyInfo.email, 200);
      const phone = cleanStr(companyInfo.phone, 60);
      const role = cleanStr(companyInfo.role, 160);
      const industry = cleanStr(companyInfo.industry, 160);
      const employeeRange = cleanStr(companyInfo.employeeRange, 80);

      const totalPoints = Number.isFinite(Number(results.totalPoints))
        ? Math.max(0, Math.min(30, Math.round(Number(results.totalPoints))))
        : 0;
      const scorePercent = Number.isFinite(Number(results.scorePercent))
        ? Math.max(0, Math.min(100, Math.round(Number(results.scorePercent))))
        : 0;
      const maturityLevel = cleanStr(
        results.maturityLevel?.label || results.maturityLevel || '',
        80
      );
      const biggestOpportunity = cleanStr(
        results.biggestOpportunity?.opportunityTitle ||
          results.biggestOpportunity ||
          '',
        160
      );
      const pillarBreakdown = Array.isArray(results.pillarBreakdown)
        ? results.pillarBreakdown.map((p) => ({
            id: cleanStr(p.id, 60),
            label: cleanStr(p.opportunityTitle || p.resultLabel, 120),
            points: Number(p.points) || 0,
            percent: Number(p.percent) || 0,
          }))
        : [];

      await db.query(
        `
        INSERT INTO hr_submissions (
          id, participant_name, company_name, email, phone, role,
          industry, employee_range, total_points, score_percent,
          maturity_level, biggest_opportunity, pillar_breakdown, answers
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14::jsonb)
        ON CONFLICT (id) DO UPDATE SET
          participant_name = EXCLUDED.participant_name,
          company_name = EXCLUDED.company_name,
          phone = EXCLUDED.phone,
          role = EXCLUDED.role,
          industry = EXCLUDED.industry,
          employee_range = EXCLUDED.employee_range,
          total_points = EXCLUDED.total_points,
          score_percent = EXCLUDED.score_percent,
          maturity_level = EXCLUDED.maturity_level,
          biggest_opportunity = EXCLUDED.biggest_opportunity,
          pillar_breakdown = EXCLUDED.pillar_breakdown,
          answers = EXCLUDED.answers
        `,
        [
          id,
          participantName,
          companyName,
          email,
          phone,
          role,
          industry,
          employeeRange,
          totalPoints,
          scorePercent,
          maturityLevel,
          biggestOpportunity,
          JSON.stringify(pillarBreakdown),
          JSON.stringify(answers),
        ]
      );

      return res.status(201).json({ id, saved: true });
    } catch (err) {
      console.error('POST /api/submissions error:', err);
      return res.status(500).json({ error: 'Failed to save submission.' });
    }
  }

  // PATCH /api/submissions — Mark consultation requested on an existing submission
  if (req.method === 'PATCH') {
    try {
      const body =
        typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const id = cleanStr(body.id, 80);
      if (!id) {
        return res.status(400).json({ error: 'Submission id is required.' });
      }
      const email = cleanStr(body.email, 200);
      const consultationMessage = cleanStr(body.message, 2000);

      await db.query(
        `
        UPDATE hr_submissions
        SET consultation_requested = TRUE,
            email = CASE WHEN $2 <> '' THEN $2 ELSE email END,
            consultation_message = $3
        WHERE id = $1
        `,
        [id, email, consultationMessage]
      );

      return res.status(200).json({ updated: true });
    } catch (err) {
      console.error('PATCH /api/submissions error:', err);
      return res.status(500).json({ error: 'Failed to update submission.' });
    }
  }

  // Admin-only routes below (GET & DELETE)
  const auth = isAdminAuthorized(req);
  if (!auth.ok) {
    if (auth.reason === 'missing_env') {
      return res.status(503).json({
        error:
          'ADMIN_PASSWORD is not set yet. Add ADMIN_PASSWORD in Vercel Project Settings → Environment Variables.',
        code: 'ADMIN_PASSWORD_NOT_CONFIGURED',
      });
    }
    return res.status(401).json({ error: 'Invalid admin password.' });
  }

  // GET /api/submissions — Return all participant assessments for admin
  if (req.method === 'GET') {
    try {
      const { rows } = await db.query(`
        SELECT
          id,
          participant_name,
          company_name,
          email,
          phone,
          role,
          industry,
          employee_range,
          total_points,
          score_percent,
          maturity_level,
          biggest_opportunity,
          pillar_breakdown,
          answers,
          consultation_requested,
          consultation_message,
          created_at
        FROM hr_submissions
        ORDER BY created_at DESC
        LIMIT 1000
      `);

      return res.status(200).json({ submissions: rows });
    } catch (err) {
      console.error('GET /api/submissions error:', err);
      return res.status(500).json({ error: 'Failed to load submissions.' });
    }
  }

  // DELETE /api/submissions?id=... — Remove a submission (e.g. test entry)
  if (req.method === 'DELETE') {
    try {
      const id = cleanStr(req.query?.id || '', 80);
      if (!id) {
        return res.status(400).json({ error: 'Submission id is required.' });
      }
      await db.query('DELETE FROM hr_submissions WHERE id = $1', [id]);
      return res.status(200).json({ deleted: true });
    } catch (err) {
      console.error('DELETE /api/submissions error:', err);
      return res.status(500).json({ error: 'Failed to delete submission.' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
