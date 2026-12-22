import React from 'react';
import { Droplets } from 'lucide-react';

/**
 * Reusable vertical tank/reservoir gauge with animated fill level,
 * tick marks, optional bubbling animation, and low-level warning state.
 */
export function TankGauge({
  level = 0,
  capacityL = 50,
  label = 'Water Tank',
  variant = 'emerald', // 'emerald' | 'sky'
  showBubbles = false,
  compact = false,
}) {
  const safeLevel = Number.isFinite(Number(level)) ? Number(level) : 0;
  const safeCapacity = Number.isFinite(Number(capacityL)) && Number(capacityL) > 0 ? Number(capacityL) : 50;
  const clamped = Math.max(0, Math.min(100, Math.round(safeLevel)));
  const isCritical = clamped <= 18;
  const isLow = clamped <= 25 && !isCritical;
  const litersRemaining = ((clamped / 100) * safeCapacity).toFixed(1);

  let fillGradient =
    variant === 'sky'
      ? 'from-sky-500 via-cyan-400 to-sky-300'
      : 'from-garden-600 via-emerald-500 to-garden-400';

  if (isCritical) {
    fillGradient = 'from-rose-600 via-rose-500 to-rose-400';
  } else if (isLow) {
    fillGradient = 'from-amber-500 via-amber-400 to-yellow-300';
  }

  return (
    <div className="flex items-center gap-4">
      <div
        className={`relative shrink-0 overflow-hidden rounded-2xl border-2 ${
          isCritical
            ? 'border-rose-300 bg-rose-50/70'
            : isLow
            ? 'border-amber-300 bg-amber-50/60'
            : variant === 'sky'
            ? 'border-sky-200 bg-sky-50/70'
            : 'border-garden-200 bg-garden-50/60'
        } ${compact ? 'h-28 w-20' : 'h-36 w-24'}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        {/* Measurement tick lines */}
        {[25, 50, 75].map((mark) => (
          <div
            key={mark}
            className="pointer-events-none absolute left-0 right-0 z-10 border-t border-dashed border-slate-400/35"
            style={{ bottom: `${mark}%` }}
          >
            <span className="ml-1 text-[9px] font-medium text-slate-500/80">
              {mark}
            </span>
          </div>
        ))}

        {/* Animated fluid fill */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${fillGradient} transition-all duration-700 ease-out`}
          style={{ height: `${clamped}%` }}
        >
          {/* Surface sheen */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/40" />

          {/* Optional air pump bubbles */}
          {showBubbles && clamped > 12 && (
            <>
              <span
                className="absolute bottom-2 left-3 h-2 w-2 rounded-full bg-white/70 animate-bubble-rise"
                style={{ animationDelay: '0s' }}
              />
              <span
                className="absolute bottom-3 left-1/2 h-2.5 w-2.5 rounded-full bg-white/60 animate-bubble-rise"
                style={{ animationDelay: '0.6s' }}
              />
              <span
                className="absolute bottom-1 right-3 h-1.5 w-1.5 rounded-full bg-white/75 animate-bubble-rise"
                style={{ animationDelay: '1.1s' }}
              />
            </>
          )}
        </div>

        {/* Center percentage label */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center">
          <span
            className={`text-lg font-extrabold tabular-nums drop-shadow-sm ${
              clamped > 52 ? 'text-white' : 'text-slate-800'
            }`}
          >
            {clamped}%
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Droplets
            className={`h-4 w-4 shrink-0 ${
              isCritical
                ? 'text-rose-500'
                : isLow
                ? 'text-amber-500'
                : variant === 'sky'
                ? 'text-sky-500'
                : 'text-garden-600'
            }`}
          />
          <span className="truncate">{label}</span>
        </div>
        <p className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {litersRemaining}{' '}
          <span className="text-sm font-semibold text-slate-500">
            / {capacityL} L
          </span>
        </p>
        <p
          className={`text-xs font-medium ${
            isCritical
              ? 'text-rose-600'
              : isLow
              ? 'text-amber-700'
              : 'text-slate-500'
          }`}
        >
          {isCritical
            ? 'Critical low level — refill recommended'
            : isLow
            ? 'Running low — monitor reservoir'
            : 'Healthy simulated reserve level'}
        </p>
      </div>
    </div>
  );
}
