import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isWarning = toast.type === 'warning' || toast.type === 'danger';
  const isSuccess = toast.type === 'success';

  return (
    <div
      className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 lg:bottom-6 lg:left-auto lg:right-6 lg:translate-x-0"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md animate-fade-in-up ${
          isWarning
            ? 'border-amber-200 bg-amber-50/95 text-amber-900'
            : isSuccess
            ? 'border-garden-200 bg-garden-900/95 text-white'
            : 'border-slate-200 bg-slate-900/95 text-white'
        }`}
      >
        <span className="mt-0.5 shrink-0">
          {isWarning ? (
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          ) : isSuccess ? (
            <CheckCircle2 className="h-4 w-4 text-garden-400" />
          ) : (
            <Info className="h-4 w-4 text-sky-400" />
          )}
        </span>
        <p className="flex-1 text-xs font-semibold leading-relaxed">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="shrink-0 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
