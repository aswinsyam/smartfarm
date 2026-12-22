/**
 * Strict runtime input validation & clamping helpers for the Express API.
 * Matches PostgreSQL column constraints in server/db/schema.sql.
 */

export const LIMITS = {
  MAX_NAME_LEN: 120,
  MAX_PHONE_LEN: 40,
  MAX_LOCATION_LEN: 160,
  MAX_MESSAGE_LEN: 1000,
  MAX_NOTIFICATIONS: 30,
  MAX_HISTORY_POINTS: 60,
  MAX_SENSORS: 8,
  MAX_MEMORY_CONSULTATIONS: 200,
};

export const VALID_SYSTEMS = new Set(['soil', 'hydro', 'complete']);
export const VALID_SPACES = new Set(['Balcony', 'Terrace', 'Backyard']);
export const VALID_SOURCES = new Set(['manual', 'auto']);
export const VALID_NOTIF_TYPES = new Set(['info', 'success', 'warning', 'danger']);
export const VALID_NOTIF_CATEGORIES = new Set(['soil', 'hydro', 'system']);

const PHONE_REGEX = /^[+0-9()\-\s]{6,40}$/;

export function isFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val);
}

export function clamp(val, min, max, fallback = min) {
  if (!isFiniteNumber(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function sanitizeString(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateConsultationInput(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request body.' };
  }

  const name = sanitizeString(body.name, LIMITS.MAX_NAME_LEN);
  const phoneWhatsapp = sanitizeString(body.phoneWhatsapp, LIMITS.MAX_PHONE_LEN);
  const location = sanitizeString(body.location, LIMITS.MAX_LOCATION_LEN);
  const selectedSystem = typeof body.selectedSystem === 'string' ? body.selectedSystem : 'complete';
  const availableSpace = typeof body.availableSpace === 'string' ? body.availableSpace : 'Balcony';
  const message = sanitizeString(body.message || '', LIMITS.MAX_MESSAGE_LEN);

  if (name.length < 2) {
    return { ok: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (!PHONE_REGEX.test(phoneWhatsapp)) {
    return { ok: false, error: 'Please enter a valid phone or WhatsApp number.' };
  }
  if (location.length < 2) {
    return { ok: false, error: 'Please enter your location.' };
  }
  if (!VALID_SYSTEMS.has(selectedSystem)) {
    return { ok: false, error: 'Invalid farming system selected.' };
  }
  if (!VALID_SPACES.has(availableSpace)) {
    return { ok: false, error: 'Invalid available space option.' };
  }

  return {
    ok: true,
    data: { name, phoneWhatsapp, location, selectedSystem, availableSpace, message },
  };
}

export function validateSettingsPatch(body = {}, existingSensors = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid settings payload.' };
  }

  const patch = {};
  const validSensorIds = new Set(existingSensors.map((s) => s.id));

  if ('autoWatering' in body) {
    if (typeof body.autoWatering !== 'boolean') {
      return { ok: false, error: 'autoWatering must be a boolean.' };
    }
    patch.autoWatering = body.autoWatering;
  }

  if ('threshold' in body) {
    if (!isFiniteNumber(body.threshold)) {
      return { ok: false, error: 'threshold must be a finite number.' };
    }
    patch.threshold = Math.round(clamp(body.threshold, 20, 75, 40));
  }

  if ('selectedSensorId' in body) {
    if (typeof body.selectedSensorId !== 'string' || (validSensorIds.size > 0 && !validSensorIds.has(body.selectedSensorId))) {
      return { ok: false, error: 'Unknown soil sensor id.' };
    }
    patch.selectedSensorId = body.selectedSensorId;
  }

  if ('airPumpOn' in body) {
    if (typeof body.airPumpOn !== 'boolean') {
      return { ok: false, error: 'airPumpOn must be a boolean.' };
    }
    patch.airPumpOn = body.airPumpOn;
  }

  return { ok: true, patch };
}

export function sanitizeDemoSyncPayload(body, current) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid sync payload.' };
  }

  const next = structuredClone(current);

  if (body.soil && typeof body.soil === 'object') {
    if (typeof body.soil.autoWatering === 'boolean') next.soil.autoWatering = body.soil.autoWatering;
    if (typeof body.soil.pumpOn === 'boolean') next.soil.pumpOn = body.soil.pumpOn;
    if (isFiniteNumber(body.soil.threshold)) {
      next.soil.threshold = Math.round(clamp(body.soil.threshold, 20, 75, next.soil.threshold));
    }
    if (isFiniteNumber(body.soil.waterTankLevel)) {
      next.soil.waterTankLevel = Math.round(clamp(body.soil.waterTankLevel, 0, 100, next.soil.waterTankLevel));
    }
    if (Array.isArray(body.soil.sensors) && body.soil.sensors.length > 0 && body.soil.sensors.length <= LIMITS.MAX_SENSORS) {
      const validIds = new Set(next.soil.sensors.map((s) => s.id));
      const incomingById = new Map(
        body.soil.sensors
          .filter((s) => s && typeof s === 'object' && validIds.has(s.id))
          .map((s) => [s.id, s])
      );
      next.soil.sensors = next.soil.sensors.map((sensor) => {
        const inc = incomingById.get(sensor.id);
        if (!inc) return sensor;
        return {
          ...sensor,
          moisture: isFiniteNumber(inc.moisture)
            ? clamp(inc.moisture, 0, 100, sensor.moisture)
            : sensor.moisture,
        };
      });
    }
  }

  if (body.hydroponics && typeof body.hydroponics === 'object') {
    const h = body.hydroponics;
    if (isFiniteNumber(h.waterLevel)) next.hydroponics.waterLevel = Math.round(clamp(h.waterLevel, 0, 100, next.hydroponics.waterLevel));
    if (isFiniteNumber(h.ph)) next.hydroponics.ph = Number(clamp(h.ph, 0, 14, next.hydroponics.ph).toFixed(1));
    if (isFiniteNumber(h.tds)) next.hydroponics.tds = Math.round(clamp(h.tds, 0, 5000, next.hydroponics.tds));
    if (isFiniteNumber(h.nutrientLevelA)) next.hydroponics.nutrientLevelA = Math.round(clamp(h.nutrientLevelA, 0, 100, next.hydroponics.nutrientLevelA));
    if (isFiniteNumber(h.nutrientLevelB)) next.hydroponics.nutrientLevelB = Math.round(clamp(h.nutrientLevelB, 0, 100, next.hydroponics.nutrientLevelB));
    if (typeof h.airPumpOn === 'boolean') next.hydroponics.airPumpOn = h.airPumpOn;
    if (typeof h.lowWaterAlertSimulated === 'boolean') next.hydroponics.lowWaterAlertSimulated = h.lowWaterAlertSimulated;
  }

  if (Array.isArray(body.notifications)) {
    next.notifications = body.notifications
      .slice(0, LIMITS.MAX_NOTIFICATIONS)
      .filter((n) => n && typeof n === 'object' && typeof n.id === 'string')
      .map((n) => ({
        id: sanitizeString(n.id, 100),
        type: VALID_NOTIF_TYPES.has(n.type) ? n.type : 'info',
        category: VALID_NOTIF_CATEGORIES.has(n.category) ? n.category : 'soil',
        title: sanitizeString(n.title || '', 180),
        message: sanitizeString(n.message || '', 500),
        timestamp: typeof n.timestamp === 'string' ? n.timestamp.slice(0, 40) : new Date().toISOString(),
        read: Boolean(n.read),
      }));
  }

  return { ok: true, data: next };
}
