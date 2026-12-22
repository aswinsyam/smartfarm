import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Info,
  Trash2,
  X,
} from 'lucide-react';

function formatNotifTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recent';
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const TYPE_STYLES = {
  danger: {
    icon: AlertTriangle,
    wrap: 'bg-rose-50 border-rose-200/80',
    iconBg: 'bg-rose-100 text-rose-600',
  },
  warning: {
    icon: AlertTriangle,
    wrap: 'bg-amber-50 border-amber-200/80',
    iconBg: 'bg-amber-100 text-amber-700',
  },
  success: {
    icon: CheckCircle2,
    wrap: 'bg-garden-50 border-garden-200/80',
    iconBg: 'bg-garden-100 text-garden-700',
  },
  info: {
    icon: Info,
    wrap: 'bg-sky-50 border-sky-200/80',
    iconBg: 'bg-sky-100 text-sky-700',
  },
};

export function NotificationDrawer({
  isOpen,
  packageId = 'complete',
  notifications = [],
  onClose,
  onMarkAllRead,
  onMarkRead,
  onClearAll,
}) {
  const [filter, setFilter] = useState('all');

  // Reset filter when switching packages
  useEffect(() => {
    setFilter('all');
  }, [packageId]);

  // Escape-key accessibility & cleanup
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filtered = useMemo(
    () =>
      notifications.filter((n) => (filter === 'all' ? true : n.category === filter)),
    [notifications, filter]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  if (!isOpen) return null;

  const showCategoryFilters = packageId === 'complete';

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Notifications panel">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notifications"
        className="absolute inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
      />

      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-fade-in-up">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Garden Alerts & Log
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {unreadCount > 0
                ? `${unreadCount} unread simulated notification${unreadCount > 1 ? 's' : ''}`
                : 'All demo alerts caught up'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter chips + bulk actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          {showCategoryFilters ? (
            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'soil', label: 'Soil' },
                { id: 'hydro', label: 'Hydro' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    filter === chip.id
                      ? 'bg-garden-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-garden-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {packageId === 'hydro' ? 'Hydroponics Alerts' : 'Soil Farming Alerts'}
            </span>
          )}

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-garden-700 hover:bg-garden-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Read all
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* List / Empty State */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm text-slate-400">
                <BellOff className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-slate-800">
                No notifications here
              </p>
              <p className="mt-1 max-w-[240px] text-xs text-slate-500">
                Toggle irrigation, adjust thresholds, or simulate a low-water alert to see live updates here.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const style = TYPE_STYLES[item.type] || TYPE_STYLES.info;
              const Icon = style.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onMarkRead?.(item.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition hover:shadow-sm ${style.wrap} ${
                    item.read ? 'opacity-80' : 'ring-1 ring-inset ring-white/80 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {item.message}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-400">
                        <span className="uppercase tracking-wider">
                          {item.category === 'hydro' ? 'Hydroponics' : 'Soil Farming'}
                        </span>
                        <span className="tabular-nums">{formatNotifTime(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
