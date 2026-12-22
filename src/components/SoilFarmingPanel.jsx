import React from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Droplets,
  Info,
  MapPin,
  Minus,
  Plus,
  Power,
  RefreshCw,
  SlidersHorizontal,
  Sprout,
  Thermometer,
  Wifi,
} from 'lucide-react';
import { getMoistureStatus, indexSensorsById } from '../data/demoData.js';
import { StatusBadge, moistureStatusVariant } from './StatusBadge.jsx';
import { TankGauge } from './TankGauge.jsx';

export function SoilFarmingPanel({
  soil,
  onSelectSensor,
  onToggleAutoWatering,
  onTogglePump,
  onChangeThreshold,
  onRefillTank,
}) {
  const {
    sensors,
    selectedSensorId,
    autoWatering,
    pumpOn,
    threshold,
    waterTankLevel,
    waterTankCapacityL,
  } = soil;

  const safeSensors = Array.isArray(sensors) ? sensors : [];
  if (safeSensors.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-card">
        <Sprout className="mx-auto mb-2 h-8 w-8 text-slate-400" />
        <p className="text-sm font-bold text-slate-800">No soil sensors configured</p>
        <p className="mt-1 text-xs text-slate-500">Reset the demo or connect soil sensors to monitor moisture.</p>
      </div>
    );
  }

  const sensorMap = indexSensorsById(safeSensors);
  const activeSensor = sensorMap.get(selectedSensorId) || safeSensors[0];
  const activeStatus = getMoistureStatus(activeSensor.moisture, threshold);
  const tankEmpty = waterTankLevel <= 0;
  const tankLow = waterTankLevel <= 25 && !tankEmpty;

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Section Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
            Soil Farming Control
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Select a soil sensor to inspect moisture, set thresholds, and simulate irrigation.
          </p>
        </div>
        <StatusBadge variant={pumpOn ? 'blue' : 'slate'} dot pulse={pumpOn}>
          Pump {pumpOn ? 'ON (Simulating)' : 'OFF'}
        </StatusBadge>
      </div>

      {/* Warning banner when tank is empty or low */}
      {(tankEmpty || tankLow) && (
        <div
          className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            tankEmpty
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                {tankEmpty
                  ? 'Simulated Water Tank Empty'
                  : 'Low Water Tank Warning'}
              </p>
              <p className="text-xs opacity-90">
                {tankEmpty
                  ? 'Pump stopped automatically in demo mode. Refill the simulated tank to continue watering.'
                  : `Water tank is at ${Math.round(waterTankLevel)}%. Consider refilling the simulated reserve.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefillTank}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-slate-800 shadow-sm border border-slate-200 transition hover:bg-slate-50 active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refill Tank (100%)
          </button>
        </div>
      )}

      {/* Two Selectable Soil Sensor Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {safeSensors.map((sensor) => {
          const status = getMoistureStatus(sensor.moisture, threshold);
          const isSelected = sensor.id === activeSensor.id;
          return (
            <button
              key={sensor.id}
              type="button"
              onClick={() => onSelectSensor(sensor.id)}
              className={`group relative rounded-3xl border p-5 text-left transition-all active:scale-[0.99] ${
                isSelected
                  ? 'border-garden-500 bg-white shadow-card-hover ring-2 ring-garden-500/20'
                  : 'border-slate-200/80 bg-white/85 shadow-card hover:border-garden-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                      isSelected
                        ? 'bg-garden-600 text-white'
                        : 'bg-garden-50 text-garden-700 group-hover:bg-garden-100'
                    }`}
                  >
                    <Sprout className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {sensor.name}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {sensor.crop}
                    </p>
                  </div>
                </div>
                <StatusBadge variant={moistureStatusVariant(status)} dot pulse={status === 'Dry'}>
                  {status}
                </StatusBadge>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <span className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                    {Math.round(sensor.moisture)}
                  </span>
                  <span className="ml-1 text-base font-bold text-slate-400">%</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Thermometer className="h-3.5 w-3.5 text-amber-500" />
                    {sensor.temperatureC}°C
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BatteryCharging className="h-3.5 w-3.5 text-garden-600" />
                    {sensor.battery}%
                  </span>
                </div>
              </div>

              {/* Mini moisture progress bar */}
              <div className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    status === 'Dry'
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                      : status === 'Wet'
                      ? 'bg-gradient-to-r from-sky-500 to-cyan-400'
                      : 'bg-gradient-to-r from-garden-600 to-emerald-400'
                  } ${pumpOn && isSelected ? 'water-stripes animate-water-flow' : ''}`}
                  style={{ width: `${Math.min(100, sensor.moisture)}%` }}
                />
                {/* Threshold tick */}
                <span
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-700/70"
                  style={{ left: `${threshold}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {sensor.location}
                </span>
                <span className={isSelected ? 'font-bold text-garden-700' : ''}>
                  {isSelected ? 'Selected Zone' : 'Tap to select'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Control Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Selected Sensor Progress Bar + Threshold Control */}
        <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card sm:p-6 lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-garden-700">
                Active Zone Detail
              </p>
              <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                {activeSensor.name} — {activeSensor.crop}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Wifi className="h-3.5 w-3.5 text-garden-600" />
              {activeSensor.signal} (Demo)
            </div>
          </div>

          {/* Visual Soil Moisture Progress Bar */}
          <div>
            <div className="mb-2 flex items-end justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-slate-900 tabular-nums">
                  {Math.round(activeSensor.moisture)}%
                </span>
                <StatusBadge variant={moistureStatusVariant(activeStatus)} size="xs">
                  {activeStatus}
                </StatusBadge>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Threshold: <strong className="text-slate-800">{threshold}%</strong>
              </span>
            </div>

            <div className="relative pt-5 pb-2">
              {/* Threshold pin callout */}
              <div
                className="pointer-events-none absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
                style={{ left: `${threshold}%` }}
              >
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  {threshold}%
                </span>
                <span className="h-2 w-0.5 bg-slate-800" />
              </div>

              <div className="relative h-6 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
                <div
                  className={`relative h-full rounded-full transition-all duration-500 ${
                    activeStatus === 'Dry'
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                      : activeStatus === 'Wet'
                      ? 'bg-gradient-to-r from-sky-500 to-cyan-400'
                      : 'bg-gradient-to-r from-garden-600 to-emerald-400'
                  } ${pumpOn ? 'water-stripes animate-water-flow' : ''}`}
                  style={{ width: `${Math.min(100, activeSensor.moisture)}%` }}
                />
                {/* Vertical threshold marker line */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-slate-900/75"
                  style={{ left: `${threshold}%` }}
                />
              </div>

              <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
                <span>0% Dry</span>
                <span>50% Normal</span>
                <span>100% Wet</span>
              </div>
            </div>
          </div>

          {/* Threshold Slider Setting */}
          <div className="rounded-2xl border border-slate-100 bg-surface-50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="moisture-threshold"
                className="flex items-center gap-2 text-sm font-bold text-slate-800"
              >
                <SlidersHorizontal className="h-4 w-4 text-garden-600" />
                Moisture Threshold Setting
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeThreshold(Math.max(20, threshold - 5))}
                  aria-label="Decrease threshold by 5 percent"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-garden-300 hover:bg-garden-50 active:scale-95"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-12 text-center text-sm font-extrabold text-garden-700 tabular-nums">
                  {threshold}%
                </span>
                <button
                  type="button"
                  onClick={() => onChangeThreshold(Math.min(75, threshold + 5))}
                  aria-label="Increase threshold by 5 percent"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-garden-300 hover:bg-garden-50 active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <input
              id="moisture-threshold"
              type="range"
              min={20}
              max={75}
              step={1}
              value={threshold}
              onChange={(e) => onChangeThreshold(Number(e.target.value))}
              className="garden-slider w-full cursor-pointer"
              style={{
                background: `linear-gradient(to right, #16a34a 0%, #16a34a ${((threshold - 20) / 55) * 100}%, #e2e8f0 ${((threshold - 20) / 55) * 100}%, #e2e8f0 100%)`,
              }}
            />

            <p className="text-xs text-slate-500">
              When Auto Watering is ON, simulated irrigation starts if a sensor drops below{' '}
              <strong className="text-slate-700">{threshold}%</strong> and pauses once well hydrated.
            </p>
          </div>
        </section>

        {/* Pump & Auto Controls + Water Tank Gauge */}
        <div className="space-y-5 lg:col-span-5">
          {/* Irrigation Controls Card */}
          <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card sm:p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Irrigation Controls
            </h3>

            {/* Auto Watering Toggle */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-surface-50 p-3.5">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Automatic Watering
                </p>
                <p className="text-xs text-slate-500">
                  {autoWatering ? 'Active — watches threshold' : 'Paused — manual control only'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoWatering}
                aria-label="Toggle automatic watering"
                onClick={() => onToggleAutoWatering(!autoWatering)}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 ${
                  autoWatering ? 'bg-garden-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    autoWatering ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Manual Pump Button */}
            <button
              type="button"
              onClick={onTogglePump}
              className={`flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-extrabold transition-all active:scale-[0.98] ${
                pumpOn
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/25 hover:bg-sky-700'
                  : 'bg-garden-600 text-white shadow-lg shadow-garden-600/25 hover:bg-garden-700'
              }`}
            >
              <Power className="h-5 w-5" />
              {pumpOn ? 'Stop Water Pump (Demo)' : 'Start Water Pump (Demo)'}
            </button>

            <div className="flex items-start gap-2 rounded-xl bg-amber-50/80 border border-amber-200/70 px-3 py-2 text-[11px] font-medium text-amber-800">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Demo simulation only: pressing the pump button simulates moisture rising and tank draining without controlling a real pump.
              </span>
            </div>
          </section>

          {/* Water Tank Level Card */}
          <section className="rounded-3xl border border-garden-100 bg-white p-5 shadow-card sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Water Tank Level
              </h3>
              <button
                type="button"
                onClick={onRefillTank}
                disabled={waterTankLevel >= 100}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-garden-200 bg-garden-50 px-3 text-xs font-bold text-garden-800 transition hover:bg-garden-100 active:scale-95 disabled:opacity-50"
              >
                <Droplets className="h-3.5 w-3.5" />
                Refill
              </button>
            </div>

            <TankGauge
              level={waterTankLevel}
              capacityL={waterTankCapacityL}
              label="Irrigation Reserve"
              variant="emerald"
              showBubbles={pumpOn}
              compact
            />
          </section>
        </div>
      </div>
    </div>
  );
}
