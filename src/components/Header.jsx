import React from 'react';
import {
  ArrowLeft,
  Bell,
  Clock,
  FlaskConical,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { FARMING_PACKAGES } from '../data/packages.js';

export function formatTimeAgo(isoString) {
  if (!isoString) return 'Just now';
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function Header({
  gardenName = 'My Smart Garden',
  selectedPackageId = 'complete',
  lastUpdated,
  unreadCount = 0,
  isRefreshing = false,
  onBackToPackages,
  onSwitchPackage,
  onRefresh,
  onReset,
  onOpenNotifications,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-garden-100/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Left: Back button + Title + Package switcher */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBackToPackages}
            title="Back to product selection"
            aria-label="Back to product selection"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:border-garden-300 hover:bg-garden-50 hover:text-garden-800 active:scale-95 sm:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Packages</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
                {gardenName}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                <FlaskConical className="h-3 w-3 shrink-0" />
                <span className="hidden md:inline">DEMO MODE – SIMULATED DATA</span>
                <span className="md:hidden">DEMO MODE</span>
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3 text-garden-600" />
                {formatTimeAgo(lastUpdated)}
              </span>

              {/* Compact system switcher */}
              <select
                aria-label="Change farming system package"
                value={selectedPackageId}
                onChange={(e) => onSwitchPackage(e.target.value)}
                className="rounded-lg border border-garden-200 bg-garden-50/70 px-2 py-0.5 text-[11px] font-bold text-garden-800 outline-none transition hover:border-garden-400 cursor-pointer"
              >
                {FARMING_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right: Action buttons */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh simulated readings"
            aria-label="Refresh simulated readings"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-garden-300 hover:bg-garden-50 hover:text-garden-700 active:scale-95 disabled:opacity-60 sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-garden-600' : ''}`} />
            <span className="hidden text-xs font-semibold sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset demo to default values"
            aria-label="Reset demo to default values"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 active:scale-95 sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden text-xs font-semibold sm:inline">Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadCount} unread)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-garden-300 hover:bg-garden-50 hover:text-garden-700 active:scale-95"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
