import React from 'react';

export function SkeletonLoader() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Loading simulated sensor data">
      {/* Hero shimmer */}
      <div className="h-36 rounded-3xl bg-white/80 p-6 shadow-card border border-garden-100">
        <div className="h-4 w-36 rounded-full bg-garden-100 mb-3" />
        <div className="h-7 w-64 rounded-lg bg-slate-200/80 mb-3" />
        <div className="h-4 w-48 rounded-full bg-slate-100" />
      </div>

      {/* KPI Grid shimmer */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-white p-4 shadow-card border border-slate-100"
          >
            <div className="flex justify-between items-center mb-4">
              <div className="h-9 w-9 rounded-xl bg-garden-100/80" />
              <div className="h-5 w-14 rounded-full bg-slate-100" />
            </div>
            <div className="h-7 w-20 rounded-md bg-slate-200/80 mb-2" />
            <div className="h-3 w-24 rounded-full bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Chart shimmer */}
      <div className="h-72 rounded-3xl bg-white p-6 shadow-card border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div className="h-5 w-44 rounded-md bg-slate-200/80" />
          <div className="h-8 w-36 rounded-full bg-slate-100" />
        </div>
        <div className="h-44 w-full rounded-2xl bg-gradient-to-t from-garden-50 to-slate-50" />
      </div>
    </div>
  );
}
