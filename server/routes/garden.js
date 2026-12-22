import { Router } from 'express';
import { getPool, isDatabaseConnected } from '../db/pool.js';
import { createDefaultGardenPayload } from '../data/defaultGarden.js';
import {
  VALID_SOURCES,
  sanitizeDemoSyncPayload,
  validateSettingsPatch,
} from '../utils/validation.js';

const router = Router();
const DEFAULT_GARDEN_ID = 'demo-garden';

let memoryState = createDefaultGardenPayload();

async function readState() {
  if (isDatabaseConnected()) {
    const pool = getPool();
    const { rows } = await pool.query(
      'SELECT payload FROM garden_state WHERE id = $1',
      [DEFAULT_GARDEN_ID]
    );
    if (rows.length > 0) {
      return rows[0].payload;
    }
    const fresh = createDefaultGardenPayload();
    await writeState(fresh);
    return fresh;
  }
  return structuredClone(memoryState);
}

async function writeState(nextState) {
  nextState.meta.lastUpdated = new Date().toISOString();
  if (isDatabaseConnected()) {
    const pool = getPool();
    await pool.query(
      `INSERT INTO garden_state (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [DEFAULT_GARDEN_ID, JSON.stringify(nextState)]
    );
    return nextState;
  }
  memoryState = structuredClone(nextState);
  return structuredClone(memoryState);
}

// GET /api/garden/sensors -> maps to frontend getSensorData()
router.get('/sensors', async (_req, res, next) => {
  try {
    const state = await readState();
    return res.json({ ...state, storage: isDatabaseConnected() ? 'postgres' : 'memory-demo' });
  } catch (err) {
    return next(err);
  }
});

// POST /api/garden/irrigation -> maps to frontend toggleIrrigation()
router.post('/irrigation', async (req, res, next) => {
  try {
    const state = await readState();
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { pumpOn, source = 'manual', sensorId } = body;

    if ('pumpOn' in body && typeof pumpOn !== 'boolean') {
      return res.status(400).json({ error: 'pumpOn must be a boolean.' });
    }
    const safeSource = VALID_SOURCES.has(source) ? source : 'manual';
    const nextPump = typeof pumpOn === 'boolean' ? pumpOn : !state.soil.pumpOn;

    if (typeof sensorId === 'string') {
      const validIds = new Set(state.soil.sensors.map((s) => s.id));
      if (validIds.has(sensorId)) {
        state.soil.selectedSensorId = sensorId;
      }
    }

    if (nextPump && state.soil.waterTankLevel <= 0) {
      return res.json({
        ok: false,
        reason: 'WATER_TANK_EMPTY',
        pumpOn: false,
        waterTankLevel: 0,
        lastUpdated: state.meta.lastUpdated,
      });
    }

    state.soil.pumpOn = nextPump;
    if (nextPump) {
      state.soil.lastIrrigationAt = new Date().toISOString();
    }
    const saved = await writeState(state);

    return res.json({
      ok: true,
      simulated: true,
      source: safeSource,
      pumpOn: saved.soil.pumpOn,
      waterTankLevel: saved.soil.waterTankLevel,
      lastIrrigationAt: saved.soil.lastIrrigationAt,
      lastUpdated: saved.meta.lastUpdated,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/garden/hydroponics -> maps to frontend getHydroponicsStatus()
router.get('/hydroponics', async (_req, res, next) => {
  try {
    const state = await readState();
    state.hydroponics.lastChecked = new Date().toISOString();
    const saved = await writeState(state);
    return res.json({
      ...saved.hydroponics,
      simulated: true,
      lastUpdated: saved.meta.lastUpdated,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/garden/settings -> maps to frontend updateSettings()
router.patch('/settings', async (req, res, next) => {
  try {
    const state = await readState();
    const validation = validateSettingsPatch(req.body, state.soil.sensors);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { autoWatering, threshold, selectedSensorId, airPumpOn } = validation.patch;

    if (typeof autoWatering === 'boolean') state.soil.autoWatering = autoWatering;
    if (typeof threshold === 'number') {
      state.soil.threshold = threshold;
      state.charts.history24h = state.charts.history24h.map((pt) => ({ ...pt, threshold }));
      state.charts.history7d = state.charts.history7d.map((pt) => ({ ...pt, threshold }));
    }
    if (typeof selectedSensorId === 'string') state.soil.selectedSensorId = selectedSensorId;
    if (typeof airPumpOn === 'boolean') {
      state.hydroponics.airPumpOn = airPumpOn;
      state.hydroponics.lastChecked = new Date().toISOString();
    }

    const saved = await writeState(state);
    return res.json({
      ok: true,
      simulated: true,
      soil: saved.soil,
      hydroponics: saved.hydroponics,
      charts: saved.charts,
      lastUpdated: saved.meta.lastUpdated,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/garden/demo/sync -> strictly validated demo snapshot persistence
router.post('/demo/sync', async (req, res, next) => {
  try {
    const current = await readState();
    const result = sanitizeDemoSyncPayload(req.body, current);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    const saved = await writeState(result.data);
    return res.json({ ok: true, lastUpdated: saved.meta.lastUpdated });
  } catch (err) {
    return next(err);
  }
});

// POST /api/garden/demo/reset -> restore default simulated values
router.post('/demo/reset', async (_req, res, next) => {
  try {
    const fresh = createDefaultGardenPayload();
    const saved = await writeState(fresh);
    return res.json({ ...saved, storage: isDatabaseConnected() ? 'postgres' : 'memory-demo' });
  } catch (err) {
    return next(err);
  }
});

export default router;
