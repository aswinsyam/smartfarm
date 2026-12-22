import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_NOTIFICATIONS,
  appendBoundedNotification,
  computeAverageMoisture,
  deriveNutrientStatus,
  getMoistureStatus,
  indexSensorsById,
  safeFixed,
} from '../src/data/demoData.js';

test('getMoistureStatus classifies Dry, Normal, and Wet accurately', () => {
  assert.equal(getMoistureStatus(39, 40), 'Dry');
  assert.equal(getMoistureStatus(40, 40), 'Normal');
  assert.equal(getMoistureStatus(59, 40), 'Normal');
  assert.equal(getMoistureStatus(60, 40), 'Wet');
  assert.equal(getMoistureStatus(95, 75), 'Wet'); // capped at 92
});

test('getMoistureStatus handles null, undefined, and NaN safely', () => {
  assert.equal(getMoistureStatus(NaN, 40), 'Dry');
  assert.equal(getMoistureStatus(undefined, 40), 'Dry');
  assert.equal(getMoistureStatus(null, null), 'Dry');
  assert.equal(getMoistureStatus(50, NaN), 'Normal');
});

test('computeAverageMoisture handles empty and corrupt arrays without NaN', () => {
  assert.equal(computeAverageMoisture([]), 0);
  assert.equal(computeAverageMoisture(null), 0);
  assert.equal(computeAverageMoisture([{ moisture: 50 }, { moisture: 30 }]), 40);
  assert.equal(computeAverageMoisture([{ moisture: 60 }, { moisture: NaN }, null]), 60);
  assert.equal(computeAverageMoisture([{ moisture: 'bad' }]), 0);
});

test('deriveNutrientStatus respects critical and low thresholds', () => {
  assert.equal(deriveNutrientStatus(78, 82, 79), 'Optimal');
  assert.equal(deriveNutrientStatus(25, 80, 80), 'Low');
  assert.equal(deriveNutrientStatus(80, 40, 80), 'Low');
  assert.equal(deriveNutrientStatus(18, 80, 80), 'Refill Needed');
  assert.equal(deriveNutrientStatus(80, 15, 80), 'Refill Needed');
  assert.equal(deriveNutrientStatus(NaN, undefined, null), 'Refill Needed');
});

test('indexSensorsById builds O(1) lookup Map and ignores malformed items', () => {
  const map = indexSensorsById([
    { id: 'soil-1', moisture: 56 },
    null,
    { id: 123, moisture: 20 },
    { id: 'soil-2', moisture: 33 },
  ]);
  assert.equal(map.size, 2);
  assert.equal(map.get('soil-1')?.moisture, 56);
  assert.equal(map.get('soil-2')?.moisture, 33);
  assert.equal(map.get('missing'), undefined);
});

test('appendBoundedNotification prevents unbounded growth', () => {
  let list = [];
  for (let i = 0; i < 65; i += 1) {
    list = appendBoundedNotification(list, { id: `n-${i}` }, MAX_NOTIFICATIONS);
  }
  assert.equal(list.length, MAX_NOTIFICATIONS);
  assert.equal(list[0].id, 'n-64');
  assert.equal(list[MAX_NOTIFICATIONS - 1].id, `n-${65 - MAX_NOTIFICATIONS}`);
});

test('safeFixed formats valid numbers and falls back safely', () => {
  assert.equal(safeFixed(6.14, 1), '6.1');
  assert.equal(safeFixed(undefined, 1, 'N/A'), 'N/A');
  assert.equal(safeFixed(NaN, 1), '0.0');
});
