/**
 * Initial simulated datasets & pure helper utilities for "My Smart Garden".
 *
 * All values are locally generated placeholders representing realistic
 * soil-farming and hydroponics IoT telemetry. No live hardware is connected.
 */

export const MAX_NOTIFICATIONS = 30;
export const MAX_HISTORY_POINTS = 60;

export const OPTIMAL_RANGES = {
  soil: {
    minWetBuffer: 20, // Moisture >= threshold + buffer => "Wet"
  },
  hydro: {
    lowWaterAlert: 25, // %
    criticalWater: 18, // %
    phMin: 5.5,
    phMax: 6.5,
    tdsMin: 650, // ppm
    tdsMax: 1000, // ppm
  },
};

export function createDefault24hHistory() {
  return [
    { label: '00:00', sensor1: 54, sensor2: 46, threshold: 40 },
    { label: '02:00', sensor1: 52, sensor2: 44, threshold: 40 },
    { label: '04:00', sensor1: 50, sensor2: 41, threshold: 40 },
    { label: '06:00', sensor1: 48, sensor2: 39, threshold: 40 },
    { label: '08:00', sensor1: 45, sensor2: 36, threshold: 40 },
    { label: '10:00', sensor1: 42, sensor2: 33, threshold: 40 },
    { label: '12:00', sensor1: 58, sensor2: 31, threshold: 40 },
    { label: '14:00', sensor1: 55, sensor2: 29, threshold: 40 },
    { label: '16:00', sensor1: 52, sensor2: 28, threshold: 40 },
    { label: '18:00', sensor1: 49, sensor2: 34, threshold: 40 },
    { label: '20:00', sensor1: 47, sensor2: 32, threshold: 40 },
    { label: 'Now', sensor1: 56, sensor2: 33, threshold: 40 },
  ];
}

export function createDefault7dHistory() {
  return [
    { label: 'Mon', sensor1: 51, sensor2: 44, threshold: 40 },
    { label: 'Tue', sensor1: 46, sensor2: 39, threshold: 40 },
    { label: 'Wed', sensor1: 61, sensor2: 47, threshold: 40 },
    { label: 'Thu', sensor1: 55, sensor2: 42, threshold: 40 },
    { label: 'Fri', sensor1: 49, sensor2: 36, threshold: 40 },
    { label: 'Sat', sensor1: 58, sensor2: 40, threshold: 40 },
    { label: 'Today', sensor1: 56, sensor2: 33, threshold: 40 },
  ];
}

export function createDefaultHydro24hHistory() {
  return [
    { label: '00:00', waterLevel: 81, ph: 6.0, tds: 805 },
    { label: '04:00', waterLevel: 80, ph: 6.0, tds: 810 },
    { label: '08:00', waterLevel: 79, ph: 6.1, tds: 815 },
    { label: '12:00', waterLevel: 79, ph: 6.2, tds: 825 },
    { label: '16:00', waterLevel: 78, ph: 6.1, tds: 822 },
    { label: '20:00', waterLevel: 78, ph: 6.1, tds: 820 },
    { label: 'Now', waterLevel: 78, ph: 6.1, tds: 820 },
  ];
}

export function createDefaultHydro7dHistory() {
  return [
    { label: 'Mon', waterLevel: 92, ph: 5.9, tds: 790 },
    { label: 'Tue', waterLevel: 89, ph: 6.0, tds: 800 },
    { label: 'Wed', waterLevel: 86, ph: 6.0, tds: 812 },
    { label: 'Thu', waterLevel: 84, ph: 6.1, tds: 818 },
    { label: 'Fri', waterLevel: 82, ph: 6.2, tds: 830 },
    { label: 'Sat', waterLevel: 80, ph: 6.1, tds: 824 },
    { label: 'Today', waterLevel: 78, ph: 6.1, tds: 820 },
  ];
}

export function createDefaultDemoState() {
  const now = new Date().toISOString();
  return {
    meta: {
      gardenName: 'My Smart Garden',
      mode: 'DEMO',
      deviceLabel: 'ESP32 Demo Node (Simulated)',
      lastUpdated: now,
      ambientTempC: 24.6,
      ambientHumidity: 62,
    },
    soil: {
      selectedSensorId: 'soil-1',
      autoWatering: true,
      pumpOn: false,
      threshold: 40,
      waterTankLevel: 76,
      waterTankCapacityL: 50,
      lastIrrigationAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
      sensors: [
        {
          id: 'soil-1',
          name: 'Raised Bed A',
          crop: 'Cherry Tomatoes',
          location: 'South Patio',
          moisture: 56,
          temperatureC: 23.1,
          battery: 94,
          signal: 'Strong',
        },
        {
          id: 'soil-2',
          name: 'Planter Box B',
          crop: 'Basil & Mint',
          location: 'Kitchen Shelf',
          moisture: 33,
          temperatureC: 22.4,
          battery: 88,
          signal: 'Good',
        },
      ],
    },
    hydroponics: {
      waterLevel: 78,
      reservoirCapacityL: 35,
      ph: 6.1,
      tds: 820,
      waterTempC: 20.8,
      airPumpOn: true,
      nutrientTankStatus: 'Optimal',
      nutrientLevelA: 82,
      nutrientLevelB: 79,
      lowWaterAlertSimulated: false,
      lastChecked: now,
    },
    charts: {
      history24h: createDefault24hHistory(),
      history7d: createDefault7dHistory(),
      hydroHistory24h: createDefaultHydro24hHistory(),
      hydroHistory7d: createDefaultHydro7dHistory(),
    },
    notifications: [
      {
        id: 'notif-init-1',
        type: 'warning',
        category: 'soil',
        title: 'Planter Box B is Dry',
        message: 'Simulated moisture reading (33%) is below the 40% threshold.',
        timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        read: false,
      },
      {
        id: 'notif-init-2',
        type: 'info',
        category: 'hydro',
        title: 'Hydroponics Running Smoothly',
        message: 'Simulated reservoir at 78%, pH 6.1, and TDS 820 ppm within optimal range.',
        timestamp: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
        read: true,
      },
      {
        id: 'notif-init-3',
        type: 'success',
        category: 'soil',
        title: 'Demo Cycle Completed',
        message: 'Simulated irrigation raised Bed A moisture to 56%. No real hardware used.',
        timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
        read: true,
      },
    ],
  };
}

/**
 * Determine human-friendly soil moisture status safely.
 * Time: O(1) | Space: O(1)
 */
export function getMoistureStatus(moisture, threshold = 40) {
  const safeMoisture = Number.isFinite(Number(moisture)) ? Number(moisture) : 0;
  const safeThreshold = threshold == null || !Number.isFinite(Number(threshold)) ? 40 : Number(threshold);
  if (safeMoisture < safeThreshold) return 'Dry';
  if (safeMoisture >= Math.min(92, safeThreshold + OPTIMAL_RANGES.soil.minWetBuffer)) return 'Wet';
  return 'Normal';
}

/**
 * Derive nutrient tank status label safely from water and nutrient mix levels.
 * Time: O(1) | Space: O(1)
 */
export function deriveNutrientStatus(waterLevel, nutrientA, nutrientB) {
  const safeWater = Number.isFinite(Number(waterLevel)) ? Number(waterLevel) : 0;
  const safeA = Number.isFinite(Number(nutrientA)) ? Number(nutrientA) : 0;
  const safeB = Number.isFinite(Number(nutrientB)) ? Number(nutrientB) : 0;
  const minNutrient = Math.min(safeA, safeB);
  if (safeWater <= OPTIMAL_RANGES.hydro.criticalWater || minNutrient < 20) {
    return 'Refill Needed';
  }
  if (safeWater <= OPTIMAL_RANGES.hydro.lowWaterAlert || minNutrient < 45) {
    return 'Low';
  }
  return 'Optimal';
}

/**
 * Compute average soil moisture across valid numeric sensor readings.
 * Returns 0 when sensors array is empty or contains no finite values (prevents NaN).
 * Time: O(n) | Space: O(1)
 */
export function computeAverageMoisture(sensors = []) {
  if (!Array.isArray(sensors) || sensors.length === 0) return 0;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < sensors.length; i += 1) {
    const val = Number(sensors[i]?.moisture);
    if (Number.isFinite(val)) {
      sum += val;
      count += 1;
    }
  }
  return count === 0 ? 0 : Math.round(sum / count);
}

/**
 * Index soil sensors into a Map for O(1) lookup by ID.
 * Time: O(n) | Space: O(n)
 */
export function indexSensorsById(sensors = []) {
  const map = new Map();
  if (!Array.isArray(sensors)) return map;
  for (let i = 0; i < sensors.length; i += 1) {
    const sensor = sensors[i];
    if (sensor && typeof sensor.id === 'string') {
      map.set(sensor.id, sensor);
    }
  }
  return map;
}

/**
 * Prepend a notification while keeping the list strictly bounded.
 * Time: O(k), k <= maxItems | Space: O(k)
 */
export function appendBoundedNotification(list = [], item, maxItems = MAX_NOTIFICATIONS) {
  const safeList = Array.isArray(list) ? list : [];
  if (safeList.length < maxItems) return [item, ...safeList];
  return [item, ...safeList.slice(0, maxItems - 1)];
}

/**
 * Safe numeric formatting helper that avoids TypeError on null/undefined/NaN.
 */
export function safeFixed(value, digits = 1, fallback = '0.0') {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(digits) : fallback;
}
