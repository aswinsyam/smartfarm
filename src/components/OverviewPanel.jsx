import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Droplets,
  Gauge,
  Power,
  ShieldCheck,
  Sprout,
  Sun,
  Waves,
  Wind,
} from 'lucide-react';
import { OPTIMAL_RANGES, computeAverageMoisture, getMoistureStatus, safeFixed } from '../data/demoData.js';
import { StatusBadge, moistureStatusVariant } from './StatusBadge.jsx';
import { MoistureChart } from './MoistureChart.jsx';

export function OverviewPanel({
  state,
  onNavigate,
  onTogglePump,
  onToggleAutoWatering,
  onToggleAirPump,
  onSelectSensor,
}) {
  const { meta, soil, hydroponics, charts } = state;

  const avgMoisture = computeAverageMoisture(soil.sensors);
  const avgStatus = getMoistureStatus(avgMoisture, soil.threshold);
  const drySensors = soil.sensors.filter(
    (s) => getMoistureStatus(s.moisture, soil.threshold) === 'Dry'
  );
  const isHydroLow = hydroponics.waterLevel <= OPTIMAL_RANGES.hydro.lowWaterAlert;
  const activeAlerts = drySensors.length + (isHydroLow ? 1 : 0) + (soil.waterTankLevel <= 25 ? 1 : 0);

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Hero Garden Overview Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-garden-800 via-garden-700 to-emerald-600 p-5 text-white shadow-lg shadow-garden-900/15 sm:p-7">
        {/* Subtle decorative circles */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-garden-300/20 blur-2xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-garden-200" />
              {activeAlerts === 0
                ? 'All Zones Healthy (Simulated)'
                : `${activeAlerts} Active Alert${activeAlerts > 1 ? 's' : ''} Need Attention`}
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Garden Overview
            </h2>
            <p className="text-xs leading-relaxed text-garden-100 sm:text-sm">
              Average soil moisture is <strong className="text-white">{avgMoisture}% ({avgStatus})</strong>, hydroponics reservoir is at{' '}
              <strong className="text-white">{hydroponics.waterLevel}%</strong>, and auto-watering is{' '}
              <strong className="text-white">{soil.autoWatering ? 'enabled' : 'paused'}</strong>.
            </p>
          </div>

          {/* Environment quick pills + Quick tab switches */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur-sm">
              <Sun className="h-4 w-4 text-amber-300" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-garden-100">
                  Ambient
                </p>
                <p className="text-sm font-extrabold tabular-nums">
                  {meta.ambientTempC}°C · {meta.ambientHumidity}%
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-white px-4 text-xs font-extrabold text-garden-800 shadow-sm transition hover:bg-garden-50 active:scale-95"
            >
              <Sprout className="h-4 w-4" />
              Open Soil Farm
            </button>

            <button
              type="button"
              onClick={() => onNavigate('hydro')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-garden-950/35 px-4 text-xs font-extrabold text-white border border-white/25 backdrop-blur-sm transition hover:bg-garden-950/50 active:scale-95"
            >
              <Waves className="h-4 w-4" />
              Hydroponics
            </button>
          </div>
        </div>
      </section>

      {/* Active Alerts Strip */}
      {activeAlerts > 0 && (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          {drySensors.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onSelectSensor(drySensors[0].id);
                onNavigate('soil');
              }}
              className="flex flex-1 items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-amber-900 transition hover:bg-amber-100/80"
            >
              <span className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span className="text-xs font-bold">
                  {drySensors.map((s) => `${s.name} (${Math.round(s.moisture)}%)`).join(', ')} below {soil.threshold}% threshold
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-amber-600" />
            </button>
          )}
          {isHydroLow && (
            <button
              type="button"
              onClick={() => onNavigate('hydro')}
              className="flex flex-1 items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-rose-900 transition hover:bg-rose-100/80"
            >
              <span className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span className="text-xs font-bold">
                  Hydroponics Low-Water Alert ({hydroponics.waterLevel}%)
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-rose-600" />
            </button>
          )}
        </div>
      )}

      {/* KPI Metrics Grid (All 5 required overview stats!) */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-5">
        {/* 1. Soil Moisture */}
        <button
          type="button"
          onClick={() => onNavigate('soil')}
          className="group rounded-3xl border border-garden-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-garden-50 text-garden-700 group-hover:bg-garden-100 transition">
              <Droplets className="h-5 w-5" />
            </div>
            <StatusBadge variant={moistureStatusVariant(avgStatus)} size="xs">
              {avgStatus}
            </StatusBadge>
          </div>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {avgMoisture}%
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Soil Moisture
          </p>
        </button>

        {/* 2. Hydroponics Water Level */}
        <button
          type="button"
          onClick={() => onNavigate('hydro')}
          className="group rounded-3xl border border-sky-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 group-hover:bg-sky-100 transition">
              <Waves className="h-5 w-5" />
            </div>
            <StatusBadge
              variant={isHydroLow ? 'red' : 'blue'}
              size="xs"
              dot={isHydroLow}
              pulse={isHydroLow}
            >
              {isHydroLow ? 'Low' : 'Good'}
            </StatusBadge>
          </div>
          <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {hydroponics.waterLevel}%
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Hydro Water Level
          </p>
        </button>

        {/* 3. Irrigation Pump Status (Interactive toggle!) */}
        <button
          type="button"
          onClick={onTogglePump}
          className={`group rounded-3xl border p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5 ${
            soil.pumpOn
              ? 'border-sky-300 bg-sky-50/70'
              : 'border-slate-100 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                soil.pumpOn
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 group-hover:bg-garden-50 group-hover:text-garden-700'
              }`}
            >
              <Power className="h-5 w-5" />
            </div>
            <StatusBadge variant={soil.pumpOn ? 'blue' : 'slate'} size="xs" dot pulse={soil.pumpOn}>
              {soil.pumpOn ? 'Running' : 'Idle'}
            </StatusBadge>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {soil.pumpOn ? 'ON' : 'OFF'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Irrigation Pump · Tap
          </p>
        </button>

        {/* 4. Hydroponics Air Pump Status (Interactive toggle!) */}
        <button
          type="button"
          onClick={() => onToggleAirPump(!hydroponics.airPumpOn)}
          className={`group rounded-3xl border p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5 ${
            hydroponics.airPumpOn
              ? 'border-garden-200 bg-garden-50/60'
              : 'border-slate-100 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                hydroponics.airPumpOn
                  ? 'bg-garden-600 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Wind className="h-5 w-5" />
            </div>
            <StatusBadge
              variant={hydroponics.airPumpOn ? 'green' : 'slate'}
              size="xs"
              dot
              pulse={hydroponics.airPumpOn}
            >
              {hydroponics.airPumpOn ? 'Active' : 'Paused'}
            </StatusBadge>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {hydroponics.airPumpOn ? 'ON' : 'OFF'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Hydro Air Pump · Tap
          </p>
        </button>

        {/* 5. Automatic Watering Status (Interactive toggle!) */}
        <button
          type="button"
          onClick={() => onToggleAutoWatering(!soil.autoWatering)}
          className="col-span-2 lg:col-span-1 group rounded-3xl border border-garden-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                soil.autoWatering
                  ? 'bg-garden-100 text-garden-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Gauge className="h-5 w-5" />
            </div>
            <StatusBadge variant={soil.autoWatering ? 'green' : 'amber'} size="xs">
              {soil.autoWatering ? 'AUTO' : 'MANUAL'}
            </StatusBadge>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            {soil.autoWatering ? 'Enabled' : 'Paused'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Auto Watering · Tap
          </p>
        </button>
      </div>

      {/* Quick Soil Sensor Strip + Embedded Chart */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MoistureChart
            history24h={charts.history24h}
            history7d={charts.history7d}
            sensors={soil.sensors}
            threshold={soil.threshold}
            compact
          />
        </div>

        <section className="flex flex-col gap-4 rounded-3xl border border-garden-100 bg-white p-5 shadow-card lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">
              Soil Zones
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="text-xs font-bold text-garden-700 hover:underline"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {soil.sensors.map((sensor) => {
              const status = getMoistureStatus(sensor.moisture, soil.threshold);
              return (
                <button
                  key={sensor.id}
                  type="button"
                  onClick={() => {
                    onSelectSensor(sensor.id);
                    onNavigate('soil');
                  }}
                  className="w-full rounded-2xl border border-slate-100 bg-surface-50 p-3.5 text-left transition hover:border-garden-300 hover:bg-garden-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {sensor.name}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {sensor.crop}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                        {Math.round(sensor.moisture)}%
                      </p>
                      <StatusBadge variant={moistureStatusVariant(status)} size="xs">
                        {status}
                      </StatusBadge>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        status === 'Dry'
                          ? 'bg-amber-500'
                          : status === 'Wet'
                          ? 'bg-sky-500'
                          : 'bg-garden-500'
                      }`}
                      style={{ width: `${Math.min(100, sensor.moisture)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-garden-100 bg-garden-50/70 p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between font-semibold text-slate-800">
              <span>Hydro pH / TDS</span>
              <span className="tabular-nums">
                {safeFixed(hydroponics.ph, 1)} pH · {Math.round(Number(hydroponics.tds) || 0)} ppm
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Simulated readings · Nutrient tank: <strong>{hydroponics.nutrientTankStatus}</strong>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
