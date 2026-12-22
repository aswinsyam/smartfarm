import { Router } from 'express';
import crypto from 'node:crypto';
import { getPool, isDatabaseConnected } from '../db/pool.js';
import { LIMITS, validateConsultationInput } from '../utils/validation.js';

const router = Router();

// Bounded circular-style append buffer (O(1) insert, capped at 200 records)
const memoryConsultations = [];
let memorySeq = 0;

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// POST /api/consultations — validate and store a customer consultation request
router.post('/', async (req, res, next) => {
  const validation = validateConsultationInput(req.body);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.error });
  }

  const { name, phoneWhatsapp, location, selectedSystem, availableSpace, message } = validation.data;

  try {
    if (isDatabaseConnected()) {
      const pool = getPool();
      const { rows } = await pool.query(
        `INSERT INTO consultations
           (name, phone_whatsapp, location, selected_system, available_space, message)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, phone_whatsapp AS "phoneWhatsapp", location,
                   selected_system AS "selectedSystem", available_space AS "availableSpace",
                   message, created_at AS "createdAt"`,
        [name, phoneWhatsapp, location, selectedSystem, availableSpace, message]
      );
      return res.status(201).json({
        ok: true,
        storedIn: 'postgres',
        consultation: rows[0],
      });
    }

    memorySeq += 1;
    const record = {
      id: memorySeq,
      name,
      phoneWhatsapp,
      location,
      selectedSystem,
      availableSpace,
      message,
      createdAt: new Date().toISOString(),
    };
    memoryConsultations.push(record);
    if (memoryConsultations.length > LIMITS.MAX_MEMORY_CONSULTATIONS) {
      memoryConsultations.shift();
    }

    return res.status(201).json({
      ok: true,
      storedIn: 'memory-demo',
      consultation: record,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/consultations — protected when ADMIN_API_KEY is configured or in production
router.get('/', async (req, res, next) => {
  const adminKey = process.env.ADMIN_API_KEY;
  if (adminKey) {
    const supplied = req.get('X-Admin-Key') || '';
    if (!safeEqual(supplied, adminKey)) {
      return res.status(401).json({ error: 'Unauthorized: valid X-Admin-Key header required.' });
    }
  } else if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      error: 'Consultations listing is disabled in production until ADMIN_API_KEY is configured.',
    });
  }

  try {
    if (isDatabaseConnected()) {
      const pool = getPool();
      const { rows } = await pool.query(
        `SELECT id, name, phone_whatsapp AS "phoneWhatsapp", location,
                selected_system AS "selectedSystem", available_space AS "availableSpace",
                message, created_at AS "createdAt"
         FROM consultations
         ORDER BY created_at DESC
         LIMIT 50`
      );
      return res.json({ storedIn: 'postgres', consultations: rows });
    }

    // Return newest-first slice (O(k), k <= 50)
    const latest = memoryConsultations.slice(-50).reverse();
    return res.json({ storedIn: 'memory-demo', consultations: latest });
  } catch (err) {
    return next(err);
  }
});

export default router;
