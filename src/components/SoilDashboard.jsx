import React from 'react';
import {
  AlertTriangle,
  Droplets,
  Gauge,
  Power,
  Sprout,
} from 'lucide-react';
import { computeAverageMoisture, getMoistureStatus } from '../data/demoData.js';
import { StatusBadge, moistureStatusVariant } from './StatusBadge.jsx';
import { SoilFarmingPanel } from './SoilFarmingPanel.jsx';
import { MoistureChart } from './MoistureChart.jsx';

/**
 * Independent Dashboard for "Smart Soil Farming" package only.
 * Displays zero hydroponics modules so soil-only customers get a clean focused app.
 */
export function SoilDashboard({
  state,
  activeTab,
  onSelectTab,
  onSelectSensor,
  onToggleAutoWatering,
  onTogglePump,
  onChangeThreshold,
  onRefillTank,
}) {
  const { soil, charts } = state;
  const avgMoisture = computeAverageMoisture(soil.sensors);
  const avgStatus = getMoistureStatus(avgMoisture, soil.threshold);
  const drySensors = soil.sensors.filter(
    (s) => getMoistureStatus(s.moisture, soil.threshold) === 'Dry'
  );

  if (activeTab === 'soil') {
    return (
      <SoilFarmingPanel
        soil={soil}
        onSelectSensor={onSelectSensor}
        onToggleAutoWatering={onToggleAutoWatering}
        onTogglePump={onTogglePump}
        onChangeThreshold={onChangeThreshold}
        onRefillTank={onRefillTank}
      />
    );
  }

  if (activeTab === 'charts') {
    return (
      <div className="space-y-5 animate-fade-in-up">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            Soil Moisture History
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Simulated 24-hour and 7-day moisture trends for Sensor 1 & Sensor 2.
          </p>
        </div>
        <MoistureChart
          history24h={charts.history24h}
          history7d={charts.history7d}
          sensors={soil.sensors}
          threshold={soil.threshold}
        />
      </div>
    );
  }

  // Overview tab (soil-focused)
  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Compact hero summary */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-garden-800 via-garden-700 to-emerald-600 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              <Sprout className="h-3.5 w-3.5" />
              Smart Soil Farming Mode
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Soil Garden Overview
            </h2>
            <p className="mt-1 text-xs text-garden-100 sm:text-sm">
              Monitoring Sensor 1 & Sensor 2 with automatic drip irrigation controls (simulated).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('soil')}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-2xl bg-white px-5 text-xs font-extrabold text-garden-800 shadow-sm transition hover:bg-garden-50 active:scale-95"
          >
            Open Full Soil Controls
          </button>
        </div>
      </section>

      {drySensors.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900" role="alert">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <p className="text-xs font-bold">
            Dry soil alert: {drySensors.map((s) => `${s.name} (${Math.round(s.moisture)}%)`).join(', ')} below {soil.threshold}% threshold.
          </p>
        </div>
      )}

      {/* Soil KPI row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-3xl border border-garden-100 bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-garden-50 text-garden-700">
              <Droplets className="h-5 w-5" />
            </div>
            <StatusBadge variant={moistureStatusVariant(avgStatus)} size="xs">{avgStatus}</StatusBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 tabular-nums">{avgMoisture}%</p>
          <p className="text-xs font-semibold text-slate-500">Avg. Soil Moisture</p>
        </div>

        <div className="rounded-3xl border border-garden-100 bg-white p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Droplets className="h-5 w-5" />
            </div>
            <StatusBadge variant={soil.waterTankLevel <= 25 ? 'amber' : 'blue'} size="xs">
              {soil.waterTankLevel <= 25 ? 'Low' : 'Good'}
            </StatusBadge>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900 tabular-nums">{Math.round(soil.waterTankLevel)}%</p>
          <p className="text-xs font-semibold text-slate-500">Water Tank Level</p>
        </div>

        <button
          type="button"
          onClick={onTogglePump}
          className={`rounded-3xl border p-4 text-left shadow-card transition hover:-translate-y-0.5 sm:p-5 ${
            soil.pumpOn ? 'border-sky-300 bg-sky-50/70' : 'border-slate-100 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${soil.pumpOn ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Power className="h-5 w-5" />
            </div>
            <StatusBadge variant={soil.pumpOn ? 'blue' : 'slate'} size="xs" dot pulse={soil.pumpOn}>
              {soil.pumpOn ? 'ON' : 'OFF'}
            </StatusBadge>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">{soil.pumpOn ? 'Running' : 'Idle'}</p>
          <p className="text-xs font-semibold text-slate-500">Manual Pump · Tap</p>
        </button>

        <button
          type="button"
          onClick={() => onToggleAutoWatering(!soil.autoWatering)}
          className="rounded-3xl border border-garden-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${soil.autoWatering ? 'bg-garden-100 text-garden-700' : 'bg-slate-100 text-slate-500'}`}>
              <Gauge className="h-5 w-5" />
            </div>
            <StatusBadge variant={soil.autoWatering ? 'green' : 'amber'} size="xs">
              {soil.autoWatering ? 'AUTO' : 'MANUAL'}
            </StatusBadge>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">{soil.autoWatering ? 'Enabled' : 'Paused'}</p>
          <p className="text-xs font-semibold text-slate-500">Auto Watering · Tap</p>
        </button>
      </div>

      {/* Interactive Soil Farming controls + Chart right underneath */}
      <SoilFarmingPanel
        soil={soil}
        onSelectSensor={onSelectSensor}
        onToggleAutoWatering={onToggleAutoWatering}
        onTogglePump={onTogglePump}
        onChangeThreshold={onChangeThreshold}
        onRefillTank={onRefillTank}
      />

      <MoistureChart
        history24h={charts.history24h}
        history7d={charts.history7d}
        sensors={soil.sensors}
        threshold={soil.threshold}
        compact
      />
    </div>
  );
}
