/**
 * Server-side default simulated telemetry (mirrored for PostgreSQL seeding
 * and in-memory fallback when PostgreSQL is offline).
 */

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

export function createDefaultGardenPayload() {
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
    ],
  };
}
