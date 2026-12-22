/**
 * Garden IoT & PERN API Service Layer (Demo Mode / ESP32-Ready Architecture)
 * ---------------------------------------------------------------------------
 * Connects to our Express + PostgreSQL backend (/api/*) when running the PERN
 * server (`npm run dev:full`), and falls back cleanly to local in-memory state
 * when the backend is unreachable (e.g., static preview).
 *
 * Security & Reliability Fixes:
 *   - Distinguishes HTTP 4xx validation errors from network offline fallbacks.
 *   - Clears AbortController timeouts cleanly in finally blocks.
 *   - Uses native structuredClone instead of JSON.parse(JSON.stringify).
 *   - Bounds local consultation fallback array (O(1) insert, max 200 items).
 */

import {
  createDefaultDemoState,
  deriveNutrientStatus,
} from '../data/demoData.js';

export const DATA_MODE = 'DEMO'; // 'DEMO' | 'LIVE_ESP32'
export const API_BASE_URL = '/api';
export const ESP32_BASE_URL = 'http://esp32-garden.local/api';
const MAX_LOCAL_CONSULTATIONS = 200;

let demoStore = createDefaultDemoState();
const localConsultations = [];
let localSeq = 0;

const simulateLatency = (ms = 200) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const clone = (value) =>
  typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));

function touchTimestamp() {
  demoStore.meta.lastUpdated = new Date().toISOString();
}

/**
 * Wrapper around fetch returning:
 *   { status: 'ok', data }        -> 2xx JSON response
 *   { status: 'client_error', error, code } -> 4xx response (MUST NOT silently fallback!)
 *   { status: 'offline' }         -> network error / timeout / 5xx server offline
 */
async function apiRequest(path, { timeoutMs = 1500, signal, ...options } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeout);
      return { status: 'aborted' };
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options,
    });

    if (res.ok) {
      const data = await res.json();
      return { status: 'ok', data };
    }

    if (res.status >= 400 && res.status < 500) {
      const errBody = await res.json().catch(() => ({}));
      return {
        status: 'client_error',
        code: res.status,
        error: errBody.error || `Request rejected (${res.status}).`,
      };
    }

    return { status: 'offline' };
  } catch {
    if (signal?.aborted) return { status: 'aborted' };
    return { status: 'offline' };
  } finally {
    clearTimeout(timeout);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

/**
 * Fetch complete garden sensor telemetry (soil + hydroponics + charts + metadata).
 */
export async function getSensorData({ simulateDelay = 280, signal } = {}) {
  if (DATA_MODE === 'LIVE_ESP32') {
    const res = await fetch(`${ESP32_BASE_URL}/sensors`, { signal });
    if (!res.ok) throw new Error(`ESP32 sensor fetch failed: ${res.status}`);
    return res.json();
  }

  const result = await apiRequest('/garden/sensors', { signal });
  if (result.status === 'aborted') return null;
  if (result.status === 'ok' && result.data?.soil && result.data?.hydroponics) {
    demoStore = {
      meta: result.data.meta,
      soil: result.data.soil,
      hydroponics: result.data.hydroponics,
      charts: result.data.charts,
      notifications: Array.isArray(result.data.notifications) ? result.data.notifications : [],
    };
    return { ...clone(demoStore), storage: result.data.storage || 'api' };
  }

  await simulateLatency(simulateDelay);
  touchTimestamp();
  return { ...clone(demoStore), storage: 'browser-demo' };
}

/**
 * Turn the soil irrigation pump ON or OFF.
 */
export async function toggleIrrigation({ pumpOn, sensorId, source = 'manual' } = {}) {
  if (DATA_MODE === 'LIVE_ESP32') {
    const res = await fetch(`${ESP32_BASE_URL}/irrigation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pumpOn, sensorId, source }),
    });
    if (!res.ok) throw new Error(`ESP32 pump command failed: ${res.status}`);
    return res.json();
  }

  const result = await apiRequest('/garden/irrigation', {
    method: 'POST',
    body: JSON.stringify({ pumpOn, sensorId, source }),
  });

  if (result.status === 'client_error') {
    return { ok: false, error: result.error };
  }

  if (result.status === 'ok') {
    if (typeof result.data.pumpOn === 'boolean') demoStore.soil.pumpOn = result.data.pumpOn;
    if (result.data.lastUpdated) demoStore.meta.lastUpdated = result.data.lastUpdated;
    return result.data;
  }

  const nextPumpState =
    typeof pumpOn === 'boolean' ? pumpOn : !demoStore.soil.pumpOn;

  if (nextPumpState && demoStore.soil.waterTankLevel <= 0) {
    return {
      ok: false,
      reason: 'WATER_TANK_EMPTY',
      pumpOn: false,
      waterTankLevel: 0,
      lastUpdated: demoStore.meta.lastUpdated,
    };
  }

  demoStore.soil.pumpOn = nextPumpState;
  if (nextPumpState) demoStore.soil.lastIrrigationAt = new Date().toISOString();
  touchTimestamp();

  return {
    ok: true,
    simulated: true,
    source,
    pumpOn: demoStore.soil.pumpOn,
    waterTankLevel: demoStore.soil.waterTankLevel,
    lastIrrigationAt: demoStore.soil.lastIrrigationAt,
    lastUpdated: demoStore.meta.lastUpdated,
  };
}

/**
 * Fetch hydroponics reservoir status, simulated pH, TDS, air pump, and nutrients.
 */
export async function getHydroponicsStatus({ simulateDelay = 160, signal } = {}) {
  if (DATA_MODE === 'LIVE_ESP32') {
    const res = await fetch(`${ESP32_BASE_URL}/hydroponics`, { signal });
    if (!res.ok) throw new Error(`ESP32 hydro fetch failed: ${res.status}`);
    return res.json();
  }

  const result = await apiRequest('/garden/hydroponics', { signal });
  if (result.status === 'aborted') return null;
  if (result.status === 'ok') return result.data;

  await simulateLatency(simulateDelay);
  demoStore.hydroponics.lastChecked = new Date().toISOString();
  touchTimestamp();
  return {
    ...clone(demoStore.hydroponics),
    simulated: true,
    lastUpdated: demoStore.meta.lastUpdated,
  };
}

/**
 * Update garden settings (autoWatering, threshold, selectedSensorId, airPumpOn).
 */
export async function updateSettings(partialSettings = {}) {
  if (DATA_MODE === 'LIVE_ESP32') {
    const res = await fetch(`${ESP32_BASE_URL}/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partialSettings),
    });
    if (!res.ok) throw new Error(`ESP32 settings update failed: ${res.status}`);
    return res.json();
  }

  const result = await apiRequest('/garden/settings', {
    method: 'PATCH',
    body: JSON.stringify(partialSettings),
  });

  if (result.status === 'client_error') {
    return { ok: false, error: result.error };
  }
  if (result.status === 'ok') return result.data;

  await simulateLatency(80);

  if (typeof partialSettings.autoWatering === 'boolean') {
    demoStore.soil.autoWatering = partialSettings.autoWatering;
  }
  if (typeof partialSettings.threshold === 'number' && Number.isFinite(partialSettings.threshold)) {
    const clamped = Math.max(20, Math.min(75, Math.round(partialSettings.threshold)));
    demoStore.soil.threshold = clamped;
    demoStore.charts.history24h = demoStore.charts.history24h.map((pt) => ({ ...pt, threshold: clamped }));
    demoStore.charts.history7d = demoStore.charts.history7d.map((pt) => ({ ...pt, threshold: clamped }));
  }
  if (typeof partialSettings.selectedSensorId === 'string') {
    demoStore.soil.selectedSensorId = partialSettings.selectedSensorId;
  }
  if (typeof partialSettings.airPumpOn === 'boolean') {
    demoStore.hydroponics.airPumpOn = partialSettings.airPumpOn;
    demoStore.hydroponics.lastChecked = new Date().toISOString();
  }
  touchTimestamp();

  return {
    ok: true,
    simulated: true,
    soil: clone(demoStore.soil),
    hydroponics: clone(demoStore.hydroponics),
    charts: clone(demoStore.charts),
    lastUpdated: demoStore.meta.lastUpdated,
  };
}

/**
 * Sync simulated tick snapshot to local demo store (no unnecessary deep clones if unchanged).
 */
export function syncDemoStoreSnapshot(snapshot) {
  if (DATA_MODE !== 'DEMO' || !snapshot) return;
  if (snapshot.soil) demoStore.soil = clone(snapshot.soil);
  if (snapshot.hydroponics) {
    demoStore.hydroponics = {
      ...clone(snapshot.hydroponics),
      nutrientTankStatus: deriveNutrientStatus(
        snapshot.hydroponics.waterLevel,
        snapshot.hydroponics.nutrientLevelA,
        snapshot.hydroponics.nutrientLevelB
      ),
    };
  }
  if (snapshot.charts) demoStore.charts = clone(snapshot.charts);
  if (snapshot.notifications) demoStore.notifications = clone(snapshot.notifications);
  touchTimestamp();
}

/**
 * Reset the simulated garden back to default demo values.
 */
export async function resetDemoState() {
  const result = await apiRequest('/garden/demo/reset', { method: 'POST' });
  if (result.status === 'ok' && result.data?.soil && result.data?.hydroponics) {
    demoStore = clone(result.data);
    return { ...clone(demoStore), storage: 'api' };
  }

  await simulateLatency(180);
  demoStore = createDefaultDemoState();
  return { ...clone(demoStore), storage: 'browser-demo' };
}

/**
 * Submit a customer consultation request to the Express + PostgreSQL API.
 * Throws validation errors returned by HTTP 4xx instead of silently faking success!
 */
export async function submitConsultation(payload) {
  const result = await apiRequest('/consultations', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 2500,
  });

  if (result.status === 'client_error') {
    throw new Error(result.error);
  }
  if (result.status === 'ok' && result.data?.ok) {
    return result.data;
  }

  // Only fallback when backend is truly offline/unreachable
  await simulateLatency(280);
  localSeq += 1;
  const record = {
    id: localSeq,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  localConsultations.push(record);
  if (localConsultations.length > MAX_LOCAL_CONSULTATIONS) {
    localConsultations.shift();
  }
  return {
    ok: true,
    storedIn: 'browser-demo',
    consultation: record,
  };
}

/**
 * Check backend Express/PostgreSQL health status.
 */
export async function checkBackendHealth({ signal } = {}) {
  const result = await apiRequest('/health', { signal, timeoutMs: 1200 });
  if (result.status === 'ok' && result.data?.ok) return result.data;
  return { ok: false, database: 'browser-demo-only' };
}
