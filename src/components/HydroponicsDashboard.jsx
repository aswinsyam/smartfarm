import React from 'react';
import {
  Activity,
  FlaskConical,
  Waves,
  Wind,
} from 'lucide-react';
import { OPTIMAL_RANGES, safeFixed } from '../data/demoData.js';
import { StatusBadge, nutrientStatusVariant } from './StatusBadge.jsx';
import { HydroponicsPanel } from './HydroponicsPanel.jsx';
import { HydroHistoryChart } from './HydroHistoryChart.jsx';

/**
 * Independent Dashboard for "Smart Hydroponics" package only.
 * Displays zero soil modules so hydro-only customers get a dedicated experience.
 */
export function HydroponicsDashboard({
  state,
  activeTab,
  onSelectTab,
  onToggleAirPump,
  onSimulateLowWater,
  onRestoreNormal,
}) {
  const { hydroponics, charts } = state;
  const isLow = hydroponics.waterLevel <= OPTIMAL_RANGES.hydro.lowWaterAlert;

  if (activeTab === 'hydro') {
    return (
      <div className="space-y-5">
        <HydroponicsPanel
          hydroponics={hydroponics}
          onToggleAirPump={onToggleAirPump}
          onSimulateLowWater={onSimulateLowWater}
          onRestoreNormal={onRestoreNormal}
        />
        <HydroHistoryChart
          history24h={charts.hydroHistory24h}
          history7d={charts.hydroHistory7d}
          compact
        />
      </div>
    );
  }

  if (activeTab === 'charts') {
    return (
      <div className="space-y-5 animate-fade-in-up">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            Hydroponics Monitoring History
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Explore simulated reservoir water level, pH, and TDS trends over 24 hours or 7 days.
          </p>
        </div>
        <HydroHistoryChart
          history24h={charts.hydroHistory24h}
          history7d={charts.hydroHistory7d}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Compact Hydro Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-800 via-sky-700 to-cyan-600 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              <Waves className="h-3.5 w-3.5" />
              Smart Hydroponics Mode
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Hydroponics System Overview
            </h2>
            <p className="mt-1 text-xs text-sky-100 sm:text-sm">
              Dedicated nutrient water, air pump, pH, and TDS telemetry (all readings simulated).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('hydro')}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-2xl bg-white px-5 text-xs font-extrabold text-sky-900 shadow-sm transition hover:bg-sky-50 active:scale-95"
          >
            Open Reservoir Controls
          </button>
        </div>
      </section>

      {/* Hydro KPI Row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-3xl border border-sky-100 bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Waves className="h-5 w-5" />
            </div>
            <StatusBadge variant={isLow ? 'red' : 'blue'} size="xs" dot pulse={isLow}>
              {isLow ? 'Low' : 'Optimal'}
            </StatusBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 tabular-nums">{hydroponics.waterLevel}%</p>
          <p className="text-xs font-semibold text-slate-500">Nutrient Tank Level</p>
        </div>

        <div className="rounded-3xl border border-garden-100 bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-garden-50 text-garden-700">
              <FlaskConical className="h-5 w-5" />
            </div>
            <StatusBadge variant="amber" size="xs">Simulated</StatusBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 tabular-nums">{safeFixed(hydroponics.ph, 1)}</p>
          <p className="text-xs font-semibold text-slate-500">pH Value (Demo)</p>
        </div>

        <div className="rounded-3xl border border-garden-100 bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Activity className="h-5 w-5" />
            </div>
            <StatusBadge variant={nutrientStatusVariant(hydroponics.nutrientTankStatus)} size="xs">
              {hydroponics.nutrientTankStatus}
            </StatusBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 tabular-nums">{Math.round(hydroponics.tds)}</p>
          <p className="text-xs font-semibold text-slate-500">TDS ppm (Simulated)</p>
        </div>

        <button
          type="button"
          onClick={() => onToggleAirPump(!hydroponics.airPumpOn)}
          className={`rounded-3xl border p-4 text-left shadow-card transition hover:-translate-y-0.5 sm:p-5 ${
            hydroponics.airPumpOn ? 'border-sky-300 bg-sky-50/70' : 'border-slate-100 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${hydroponics.airPumpOn ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Wind className="h-5 w-5" />
            </div>
            <StatusBadge variant={hydroponics.airPumpOn ? 'blue' : 'slate'} size="xs" dot pulse={hydroponics.airPumpOn}>
              {hydroponics.airPumpOn ? 'ON' : 'OFF'}
            </StatusBadge>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">{hydroponics.airPumpOn ? 'Active' : 'Paused'}</p>
          <p className="text-xs font-semibold text-slate-500">Air Pump · Tap</p>
        </button>
      </div>

      <HydroponicsPanel
        hydroponics={hydroponics}
        onToggleAirPump={onToggleAirPump}
        onSimulateLowWater={onSimulateLowWater}
        onRestoreNormal={onRestoreNormal}
      />

      <HydroHistoryChart
        history24h={charts.hydroHistory24h}
        history7d={charts.hydroHistory7d}
        compact
      />
    </div>
  );
}
