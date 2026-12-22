import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, FlaskConical } from 'lucide-react';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-2xl border border-garden-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-1.5 text-xs font-bold text-slate-700">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-extrabold text-slate-900 tabular-nums">
              {entry.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MoistureChart({
  history24h = [],
  history7d = [],
  sensors = [],
  threshold = 40,
  compact = false,
}) {
  const [range, setRange] = useState('24h'); // '24h' | '7d'
  const [visibleSeries, setVisibleSeries] = useState({
    sensor1: true,
    sensor2: true,
  });

  const data = range === '24h' ? history24h : history7d;
  const sensor1Name = sensors[0]?.name || 'Raised Bed A';
  const sensor2Name = sensors[1]?.name || 'Planter Box B';

  const hasAnySeries = visibleSeries.sensor1 || visibleSeries.sensor2;

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="rounded-3xl border border-garden-100 bg-white p-4 shadow-card sm:p-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Soil Moisture History
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <FlaskConical className="h-3 w-3 text-garden-600" />
              Simulated Data
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Dashed line shows your {threshold}% watering threshold.
          </p>
        </div>

        {/* 24h / 7d segmented control */}
        <div
          className="inline-flex rounded-2xl bg-slate-100 p-1 self-start sm:self-auto"
          role="tablist"
          aria-label="Chart time range"
        >
          {[
            { id: '24h', label: 'Last 24 hours' },
            { id: '7d', label: 'Last 7 days' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={range === option.id}
              onClick={() => setRange(option.id)}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold transition ${
                range === option.id
                  ? 'bg-white text-garden-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sensor legend toggles */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggleSeries('sensor1')}
          className={`inline-flex min-h-[34px] items-center gap-2 rounded-full border px-3 text-xs font-semibold transition ${
            visibleSeries.sensor1
              ? 'border-garden-300 bg-garden-50 text-garden-800'
              : 'border-slate-200 bg-white text-slate-400 line-through'
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              visibleSeries.sensor1 ? 'bg-garden-600' : 'bg-slate-300'
            }`}
          />
          {sensor1Name}
        </button>

        <button
          type="button"
          onClick={() => toggleSeries('sensor2')}
          className={`inline-flex min-h-[34px] items-center gap-2 rounded-full border px-3 text-xs font-semibold transition ${
            visibleSeries.sensor2
              ? 'border-sky-300 bg-sky-50 text-sky-800'
              : 'border-slate-200 bg-white text-slate-400 line-through'
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              visibleSeries.sensor2 ? 'bg-sky-500' : 'bg-slate-300'
            }`}
          />
          {sensor2Name}
        </button>

        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
          <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
          Threshold ({threshold}%)
        </span>
      </div>

      {/* Chart / Empty state */}
      <div className={`mt-4 w-full ${compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'}`}>
        {!hasAnySeries || data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
            <BarChart3 className="mb-2 h-8 w-8 text-slate-400" />
            <p className="text-sm font-bold text-slate-700">
              No sensor series selected
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select at least one soil sensor above to display moisture trends.
            </p>
            <button
              type="button"
              onClick={() => setVisibleSeries({ sensor1: true, sensor2: true })}
              className="mt-3 rounded-xl bg-garden-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-garden-700"
            >
              Show Both Sensors
            </button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id="soil1Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="soil2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={threshold}
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="6 4"
              />

              {visibleSeries.sensor1 && (
                <Area
                  type="monotone"
                  dataKey="sensor1"
                  name={sensor1Name}
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  fill="url(#soil1Grad)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                />
              )}
              {visibleSeries.sensor2 && (
                <Area
                  type="monotone"
                  dataKey="sensor2"
                  name={sensor2Name}
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill="url(#soil2Grad)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
