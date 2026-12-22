import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react';
import { OPTIMAL_RANGES, safeFixed } from '../data/demoData.js';
import { StatusBadge, nutrientStatusVariant } from './StatusBadge.jsx';
import { TankGauge } from './TankGauge.jsx';

function RangeMeter({ value, min, max, optMin, optMax, unit = '' }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const optStart = ((optMin - min) / (max - min)) * 100;
  const optWidth = ((optMax - optMin) / (max - min)) * 100;
  const inRange = value >= optMin && value <= optMax;

  return (
    <div className="space-y-1.5">
      <div className="relative h-3 w-full rounded-full bg-slate-100">
        {/* Optimal zone band */}
        <div
          className="absolute top-0 bottom-0 rounded-full bg-garden-200/80"
          style={{ left: `${optStart}%`, width: `${optWidth}%` }}
        />
        {/* Current reading marker */}
        <div
          className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md transition-all duration-500 ${
            inRange ? 'bg-garden-600' : 'bg-amber-500'
          }`}
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-semibold text-slate-400 tabular-nums">
        <span>{min}{unit}</span>
        <span className="text-garden-700">
          Optimal: {optMin}–{optMax}{unit}
        </span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

export function HydroponicsPanel({
  hydroponics,
  onToggleAirPump,
  onSimulateLowWater,
  onRestoreNormal,
}) {
  const {
    waterLevel,
    reservoirCapacityL,
    ph,
    tds,
    waterTempC,
    airPumpOn,
    nutrientTankStatus,
    nutrientLevelA,
    nutrientLevelB,
    lowWaterAlertSimulated,
  } = hydroponics;

  const isLowWater = waterLevel <= OPTIMAL_RANGES.hydro.lowWaterAlert;
  const phOptimal = ph >= OPTIMAL_RANGES.hydro.phMin && ph <= OPTIMAL_RANGES.hydro.phMax;
  const tdsOptimal = tds >= OPTIMAL_RANGES.hydro.tdsMin && tds <= OPTIMAL_RANGES.hydro.tdsMax;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            Hydroponics System
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Monitor simulated reservoir level, oxygenation, pH, TDS, and nutrient balance.
          </p>
        </div>
        <StatusBadge variant="blue" size="sm">
          <FlaskConical className="h-3.5 w-3.5" />
          All Readings Simulated
        </StatusBadge>
      </div>

      {/* Low-water alert banner */}
      {isLowWater && (
        <div
          className="flex flex-col gap-3 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-rose-900 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold">
                Low-Water Alert Triggered (Simulated)
              </p>
              <p className="text-xs text-rose-700/90 mt-0.5">
                Reservoir level dropped to {waterLevel}%. Air pump oxygenation efficiency may decrease. Restore normal status to clear this demo alert.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRestoreNormal}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Restore Normal Status
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Reservoir Gauge + Simulation Controls */}
        <section className="rounded-3xl border border-sky-100 bg-white p-5 shadow-card sm:p-6 lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Waves className="h-5 w-5" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Reservoir Water Level
                </h3>
              </div>
              <StatusBadge variant={nutrientStatusVariant(nutrientTankStatus)} dot pulse={isLowWater}>
                {nutrientTankStatus}
              </StatusBadge>
            </div>

            <TankGauge
              level={waterLevel}
              capacityL={reservoirCapacityL}
              label="Hydro Reservoir"
              variant="sky"
              showBubbles={airPumpOn}
            />

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <Thermometer className="h-4 w-4 text-sky-500" />
                Water Temp (Simulated)
              </span>
              <span className="font-extrabold text-slate-900 tabular-nums">
                {waterTempC}°C
              </span>
            </div>
          </div>

          {/* Demo Alert Simulation Controls */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Alert Scenario Simulator
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onSimulateLowWater}
                disabled={lowWaterAlertSimulated && isLowWater}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98] disabled:opacity-50"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Simulate Low-Water
              </button>
              <button
                type="button"
                onClick={onRestoreNormal}
                disabled={!isLowWater && !lowWaterAlertSimulated}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-garden-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-garden-700 active:scale-[0.98] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Restore Normal
              </button>
            </div>
          </div>
        </section>

        {/* Right Side: pH, TDS, Air Pump, Nutrients */}
        <div className="space-y-5 lg:col-span-7">
          {/* pH & TDS Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* pH Value */}
            <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    pH Value
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                    <FlaskConical className="h-3 w-3" />
                    Simulated value
                  </p>
                </div>
                <StatusBadge variant={phOptimal ? 'green' : 'amber'} size="xs">
                  {phOptimal ? 'Balanced' : 'Adjust'}
                </StatusBadge>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                  {safeFixed(ph, 1)}
                </span>
                <span className="text-sm font-bold text-slate-400">pH</span>
              </div>

              <RangeMeter
                value={ph}
                min={4.5}
                max={8.0}
                optMin={OPTIMAL_RANGES.hydro.phMin}
                optMax={OPTIMAL_RANGES.hydro.phMax}
              />
            </section>

            {/* TDS Value */}
            <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    TDS Value
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                    <FlaskConical className="h-3 w-3" />
                    Simulated value
                  </p>
                </div>
                <StatusBadge variant={tdsOptimal ? 'green' : 'amber'} size="xs">
                  {tdsOptimal ? 'Optimal' : 'Check Mix'}
                </StatusBadge>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                  {Math.round(tds)}
                </span>
                <span className="text-sm font-bold text-slate-400">ppm</span>
              </div>

              <RangeMeter
                value={tds}
                min={300}
                max={1400}
                optMin={OPTIMAL_RANGES.hydro.tdsMin}
                optMax={OPTIMAL_RANGES.hydro.tdsMax}
              />
            </section>
          </div>

          {/* Air Pump Control Card */}
          <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition ${
                  airPumpOn
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Wind className={`h-6 w-6 ${airPumpOn ? 'animate-pulse' : ''}`} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Hydroponics Air Pump
                  </h3>
                  <StatusBadge variant={airPumpOn ? 'blue' : 'slate'} size="xs" dot pulse={airPumpOn}>
                    {airPumpOn ? 'ON' : 'OFF'}
                  </StatusBadge>
                </div>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {airPumpOn
                    ? 'Simulated oxygen bubbles circulating through reservoir.'
                    : 'Air stone paused in demo mode.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={airPumpOn}
              aria-label="Toggle hydroponics air pump"
              onClick={() => onToggleAirPump(!airPumpOn)}
              className={`min-h-[44px] shrink-0 rounded-2xl px-5 text-xs font-extrabold transition active:scale-95 ${
                airPumpOn
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-sky-600 text-white shadow-sm hover:bg-sky-700'
              }`}
            >
              {airPumpOn ? 'Turn Air Pump OFF' : 'Turn Air Pump ON'}
            </button>
          </section>

          {/* Nutrient Tank Status */}
          <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-garden-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Nutrient Tank Status
                </h3>
              </div>
              <StatusBadge variant={nutrientStatusVariant(nutrientTankStatus)}>
                {nutrientTankStatus}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { label: 'Nutrient Mix A (Grow)', value: nutrientLevelA, color: 'bg-garden-500' },
                { label: 'Nutrient Mix B (Bloom)', value: nutrientLevelB, color: 'bg-emerald-400' },
              ].map((mix) => (
                <div key={mix.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">{mix.label}</span>
                    <span className="text-slate-900 tabular-nums">{mix.value}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        mix.value <= 25 ? 'bg-rose-500' : mix.color
                      }`}
                      style={{ width: `${mix.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
