import React from 'react';

const VARIANT_CLASSES = {
  green: 'bg-garden-50 text-garden-800 border-garden-200/80',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/90',
  red: 'bg-rose-50 text-rose-700 border-rose-200/90',
  blue: 'bg-sky-50 text-sky-800 border-sky-200/80',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_CLASSES = {
  green: 'bg-garden-500',
  amber: 'bg-amber-500',
  red: 'bg-rose-500',
  blue: 'bg-sky-500',
  slate: 'bg-slate-400',
};

export function StatusBadge({
  children,
  variant = 'green',
  dot = false,
  pulse = false,
  size = 'sm',
  className = '',
}) {
  const sizeClass =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px] gap-1.5'
      : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.slate} ${sizeClass} ${className}`}
    >
      {dot && (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${DOT_CLASSES[variant] || DOT_CLASSES.slate}`}
            />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${DOT_CLASSES[variant] || DOT_CLASSES.slate}`}
          />
        </span>
      )}
      {children}
    </span>
  );
}

export function moistureStatusVariant(status) {
  if (status === 'Dry') return 'amber';
  if (status === 'Wet') return 'blue';
  return 'green';
}

export function nutrientStatusVariant(status) {
  if (status === 'Refill Needed') return 'red';
  if (status === 'Low') return 'amber';
  return 'green';
}
