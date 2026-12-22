import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIMITS,
  sanitizeDemoSyncPayload,
  validateConsultationInput,
  validateSettingsPatch,
} from '../server/utils/validation.js';
import { createDefaultGardenPayload } from '../server/data/defaultGarden.js';
import { createRateLimiter } from '../server/middleware/security.js';

test('validateConsultationInput accepts valid data and truncates oversized fields', () => {
  const ok = validateConsultationInput({
    name: '  Asha Rao  ',
    phoneWhatsapp: '+91 98765 43210',
    location: 'Chennai',
    selectedSystem: 'hydro',
    availableSpace: 'Terrace',
    message: 'x'.repeat(1500),
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.name, 'Asha Rao');
  assert.equal(ok.data.message.length, LIMITS.MAX_MESSAGE_LEN);
});

test('validateConsultationInput rejects bad phone, missing fields, and invalid enums', () => {
  assert.equal(validateConsultationInput({ name: 'A', phoneWhatsapp: '+91 999999', location: 'Pune' }).ok, false);
  assert.equal(validateConsultationInput({ name: 'Asha', phoneWhatsapp: 'not-a-phone!!!', location: 'Pune' }).ok, false);
  assert.equal(
    validateConsultationInput({
      name: 'Asha',
      phoneWhatsapp: '+91 999999',
      location: 'Pune',
      selectedSystem: 'invalid_pkg',
    }).ok,
    false
  );
  assert.equal(
    validateConsultationInput({
      name: 'Asha',
      phoneWhatsapp: '+91 999999',
      location: 'Pune',
      availableSpace: 'RoofTop',
    }).ok,
    false
  );
  assert.equal(validateConsultationInput(null).ok, false);
});

test('validateSettingsPatch rejects NaN/Infinity/unknown sensors and clamps valid thresholds', () => {
  const sensors = [{ id: 'soil-1' }, { id: 'soil-2' }];
  assert.equal(validateSettingsPatch({ threshold: NaN }, sensors).ok, false);
  assert.equal(validateSettingsPatch({ threshold: Infinity }, sensors).ok, false);
  assert.equal(validateSettingsPatch({ autoWatering: 'yes' }, sensors).ok, false);
  assert.equal(validateSettingsPatch({ selectedSensorId: 'hacked-id' }, sensors).ok, false);

  const clamped = validateSettingsPatch({ threshold: 999, airPumpOn: false, selectedSensorId: 'soil-2' }, sensors);
  assert.equal(clamped.ok, true);
  assert.equal(clamped.patch.threshold, 75);
  assert.equal(clamped.patch.airPumpOn, false);
  assert.equal(clamped.patch.selectedSensorId, 'soil-2');
});

test('sanitizeDemoSyncPayload clamps out-of-range metrics and caps notifications', () => {
  const base = createDefaultGardenPayload();
  const res = sanitizeDemoSyncPayload(
    {
      soil: { waterTankLevel: -50, threshold: 10, sensors: [{ id: 'soil-1', moisture: 200 }, { id: 'evil', moisture: 50 }] },
      hydroponics: { waterLevel: 150, ph: -3, tds: 99999 },
      notifications: Array.from({ length: 100 }, (_, i) => ({
        id: `n-${i}`,
        type: 'unknown',
        category: 'other',
        title: `Title ${i}`,
        message: 'Body',
      })),
    },
    base
  );

  assert.equal(res.ok, true);
  assert.equal(res.data.soil.waterTankLevel, 0);
  assert.equal(res.data.soil.threshold, 20);
  assert.equal(res.data.soil.sensors.length, 2);
  assert.equal(res.data.soil.sensors[0].moisture, 100);
  assert.equal(res.data.hydroponics.waterLevel, 100);
  assert.equal(res.data.hydroponics.ph, 0);
  assert.equal(res.data.hydroponics.tds, 5000);
  assert.equal(res.data.notifications.length, LIMITS.MAX_NOTIFICATIONS);
  assert.equal(res.data.notifications[0].type, 'info');
});

test('createRateLimiter enforces maxRequests and returns 429', () => {
  const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2, maxTrackedIps: 2 });
  const makeRes = () => ({
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
  });

  let nextCalls = 0;
  const req = { ip: '1.2.3.4' };
  const res1 = makeRes();
  limiter(req, res1, () => { nextCalls += 1; });
  limiter(req, makeRes(), () => { nextCalls += 1; });
  const res3 = makeRes();
  limiter(req, res3, () => { nextCalls += 1; });

  assert.equal(nextCalls, 2);
  assert.equal(res3.statusCode, 429);
  assert.ok(res3.headers['Retry-After']);
});
