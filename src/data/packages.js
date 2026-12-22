/**
 * Smart Farming Product Packages — Single Source of Truth.
 * Note: Strictly lists real system capabilities only.
 * No fabricated prices, availability, reviews, or performance statistics.
 */

export const FARMING_PACKAGES = [
  {
    id: 'soil',
    name: 'Smart Soil Farming',
    shortName: 'Soil Farming',
    tagline: 'Independent soil-based monitoring & drip irrigation.',
    cta: 'Explore Soil Farming',
    image: '/images/soil-farming.jpg',
    accent: 'emerald',
    badge: 'Soil-Based Only',
    description:
      'Designed for home growers who want smart automation for traditional pots, planters, and grow bags without installing hydroponics.',
    features: [
      'Grow bags and pots',
      'Soil moisture monitoring',
      'Automatic drip irrigation',
      'Water tank monitoring',
      'Mobile dashboard',
      'Manual and automatic watering controls',
    ],
    bestFor: 'Tomatoes, herbs, peppers, and flowering plants in soil containers.',
    dashboardTabs: ['overview', 'soil', 'charts'],
  },
  {
    id: 'hydro',
    name: 'Smart Hydroponics',
    shortName: 'Hydroponics',
    tagline: 'Independent compact soil-free growing & reservoir telemetry.',
    cta: 'Explore Hydroponics',
    image: '/images/hydroponics.jpg',
    accent: 'sky',
    badge: 'Soil-Free Only',
    description:
      'A clean, compact soil-free setup built for leafy greens and herbs, with dedicated water-level, air-pump, pH, and TDS monitoring.',
    features: [
      'Compact soil-free growing system',
      'Nutrient water monitoring',
      'Water-level monitoring',
      'Air pump monitoring',
      'Simulated pH and TDS readings',
      'Mobile dashboard',
    ],
    bestFor: 'Lettuce, basil, mint, spinach, and compact indoor or balcony greens.',
    dashboardTabs: ['overview', 'hydro', 'charts'],
  },
  {
    id: 'complete',
    name: 'Complete Smart Home Farming',
    shortName: 'Complete System',
    tagline: 'Both systems unified in one smart dashboard with independent controls.',
    cta: 'Explore Complete System',
    image: '/images/complete-system.jpg',
    accent: 'forest',
    badge: 'Soil + Hydroponics',
    description:
      'Combine soil-based grow bags and compact hydroponics under one shared monitoring view while keeping every pump and alert independent.',
    features: [
      'Smart Soil Farming',
      'Smart Hydroponics',
      'One shared monitoring dashboard',
      'Independent controls for both systems',
      'Combined garden overview',
    ],
    bestFor: 'Balconies, terraces, and backyards running both soil and soil-free crops.',
    dashboardTabs: ['overview', 'soil', 'hydro', 'charts'],
  },
];

export const PACKAGE_MAP = FARMING_PACKAGES.reduce((acc, pkg) => {
  acc[pkg.id] = pkg;
  return acc;
}, {});

export const COMPARISON_ROWS = [
  { label: 'Grow bags & soil pots', soil: true, hydro: false, complete: true },
  { label: 'Soil moisture sensors & threshold alerts', soil: true, hydro: false, complete: true },
  { label: 'Auto & manual drip irrigation control', soil: true, hydro: false, complete: true },
  { label: 'Water tank level monitoring', soil: true, hydro: false, complete: true },
  { label: 'Compact soil-free hydroponic growing', soil: false, hydro: true, complete: true },
  { label: 'Simulated pH & TDS readings', soil: false, hydro: true, complete: true },
  { label: 'Hydroponics air pump & nutrient alerts', soil: false, hydro: true, complete: true },
  { label: 'One shared dashboard for both systems', soil: false, hydro: false, complete: true },
  { label: 'Mobile-first demo dashboard (No login)', soil: true, hydro: true, complete: true },
  { label: 'Future ESP32 integration architecture', soil: true, hydro: true, complete: true },
];
