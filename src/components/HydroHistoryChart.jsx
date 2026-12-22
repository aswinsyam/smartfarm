import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FlaskConical, Waves } from 'lucide-react';

const METRICS = [
  { id: 'waterLevel', label: 'Water Level', unit: '%', color: '#0ea5e9', domain: [0, 100] },
  { id: 'ph', label: 'pH (Simulated)', unit: ' pH', color: '#16a34a', domain: [4.5, 8] },
  { id: 'tds', label: 'TDS (Simulated)', unit: ' ppm', color: '#6366f1', domain: [400, 1300] },
];

function HydroTooltip({ active, payload, label, metric }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-2xl border border-sky-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="text-xs font-bold text-slate-700">{label}</p>
      <p className="mt-1 text-sm font-extrabold text-slate-900 tabular-nums">
        {payload[0].value}
        {metric.unit}
      </p>
      <p className="text-[10px] font-medium text-amber-700">Simulated reading</p>
    </div>
  );
}

export function HydroHistoryChart({ history24h = [], history7d = [], compact = false }) {
  const [range, setRange] = useState('24h');
  const [metricId, setMetricId] = useState('waterLevel');

  const metric = METRICS.find((m) => m.id === metricId) || METRICS[0];
  const data = range === '24h' ? history24h : history7d;

  return (
    <section className="rounded-3xl border border-sky-100 bg-white p-4 shadow-card sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg">
              <Waves className="h-4 w-4 text-sky-600" />
              Hydroponics Monitoring History
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              <FlaskConical className="h-3 w-3" />
              Simulated Data
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Track simulated reservoir level, pH balance, and TDS concentration.
          </p>
        </div>

        <div className="inline-flex rounded-2xl bg-slate-100 p-1 self-start sm:self-auto" role="tablist">
          {[
            { id: '24h', label: 'Last 24 hours' },
            { id: '7d', label: 'Last 7 days' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={range === opt.id}
              onClick={() => setRange(opt.id)}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold transition ${
                range === opt.id
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metric switch chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {METRICS.map((m) => {
          const active = m.id === metricId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMetricId(m.id)}
              className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition ${
                active
                  ? 'border-transparent text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
              style={active ? { backgroundColor: m.color } : undefined}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#ffffff' : m.color }}
              />
              {m.label}
            </button>
          );
        })}
      </div>

      <div className={`mt-4 w-full ${compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`hydroGrad-${metric.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={metric.color} stopOpacity={0.28} />
                <stop offset="95%" stopColor={metric.color} stopOpacity={0.02} />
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
              domain={metric.domain}
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<HydroTooltip metric={metric} />} />
            <Area
              type="monotone"
              dataKey={metric.id}
              name={metric.label}
              stroke={metric.color}
              strokeWidth={2.5}
              fill={`url(#hydroGrad-${metric.id})`}
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
