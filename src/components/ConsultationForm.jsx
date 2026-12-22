import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import { FARMING_PACKAGES, PACKAGE_MAP } from '../data/packages.js';
import { submitConsultation } from '../services/gardenApi.js';

const SPACE_OPTIONS = ['Balcony', 'Terrace', 'Backyard'];
const PHONE_REGEX = /^[+0-9()\-\s]{6,40}$/;

export function ConsultationSection({ defaultSystem = 'complete', id = 'consultation' }) {
  const [form, setForm] = useState({
    name: '',
    phoneWhatsapp: '',
    location: '',
    selectedSystem: defaultSystem,
    availableSpace: 'Balcony',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, selectedSystem: defaultSystem }));
  }, [defaultSystem]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleFocusForm = () => {
    setSubmittedRecord(null);
    document.getElementById('consult-name')?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = form.name.trim();
    const cleanPhone = form.phoneWhatsapp.trim();
    const cleanLocation = form.location.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone or WhatsApp number (digits, +, spaces, or dashes).');
      return;
    }
    if (cleanLocation.length < 2) {
      setError('Please enter your city or neighborhood.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const result = await submitConsultation({
        ...form,
        name: cleanName,
        phoneWhatsapp: cleanPhone,
        location: cleanLocation,
        message: form.message.trim(),
      });
      setSubmittedRecord(result);
      setForm({
        name: '',
        phoneWhatsapp: '',
        location: '',
        selectedSystem: defaultSystem,
        availableSpace: 'Balcony',
        message: '',
      });
    } catch (err) {
      setError(err.message || 'Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      className="relative overflow-hidden rounded-[2rem] border border-garden-200/80 bg-gradient-to-br from-garden-900 via-garden-800 to-emerald-700 p-6 text-white shadow-2xl shadow-garden-950/15 sm:p-10"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-garden-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-emerald-300/15 blur-3xl" />

      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left CTA pitch */}
        <div className="space-y-5 lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-garden-200" />
            Custom Space Planning
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl leading-tight">
            Ready to Start Your Smart Garden?
          </h2>

          <p className="text-sm leading-relaxed text-garden-100 sm:text-base">
            Tell us whether you want soil-based pots, compact hydroponics, or both combined. Choose your system independently—no bundled purchase required.
          </p>

          <button
            type="button"
            onClick={handleFocusForm}
            className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-garden-900 shadow-lg transition hover:bg-garden-50 active:scale-[0.98]"
          >
            <MessageSquare className="h-4 w-4" />
            Request a Consultation
          </button>

          <div className="flex items-start gap-2 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs text-garden-100 backdrop-blur-sm">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-garden-200" />
            <span>
              Backed by our Express + PostgreSQL API (<code className="font-semibold text-white">POST /api/consultations</code>), with automatic local demo fallback when no database is attached.
            </span>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white p-5 text-slate-900 shadow-2xl sm:p-7">
            {submittedRecord ? (
              <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in-up">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-garden-100 text-garden-700">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Consultation Request Saved
                </h3>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  Thank you, <strong>{submittedRecord.consultation?.name}</strong>. Your inquiry for{' '}
                  <strong>
                    {PACKAGE_MAP[submittedRecord.consultation?.selectedSystem]?.name || 'Smart Garden'}
                  </strong>{' '}
                  ({submittedRecord.consultation?.availableSpace}) has been recorded.
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                  <Database className="h-3.5 w-3.5 text-garden-600" />
                  Storage mode:{' '}
                  {submittedRecord.storedIn === 'postgres'
                    ? 'PostgreSQL Database'
                    : submittedRecord.storedIn === 'memory-demo'
                    ? 'Express API (Demo Memory)'
                    : 'Local Browser Demo Store'}
                </span>
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="mt-6 min-h-[44px] rounded-2xl bg-garden-600 px-6 text-xs font-extrabold text-white transition hover:bg-garden-700 active:scale-95"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Request a Consultation
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    Share your space details below. Demo submissions do not commit you to any purchase.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700" role="alert">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="consult-name" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Name *
                    </label>
                    <input
                      id="consult-name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Your full name"
                      className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-surface-50 px-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-garden-500 focus:bg-white focus:ring-2 focus:ring-garden-500/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="consult-phone" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="consult-phone"
                      type="tel"
                      required
                      maxLength={40}
                      autoComplete="tel"
                      value={form.phoneWhatsapp}
                      onChange={(e) => handleChange('phoneWhatsapp', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-surface-50 px-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-garden-500 focus:bg-white focus:ring-2 focus:ring-garden-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="consult-location" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Location *
                    </label>
                    <input
                      id="consult-location"
                      type="text"
                      required
                      maxLength={160}
                      value={form.location}
                      onChange={(e) => handleChange('location', e.target.value)}
                      placeholder="City / Neighborhood"
                      className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-surface-50 px-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-garden-500 focus:bg-white focus:ring-2 focus:ring-garden-500/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="consult-system" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Selected Farming System
                    </label>
                    <select
                      id="consult-system"
                      value={form.selectedSystem}
                      onChange={(e) => handleChange('selectedSystem', e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-surface-50 px-3.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-garden-500 focus:bg-white focus:ring-2 focus:ring-garden-500/20"
                    >
                      {FARMING_PACKAGES.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-slate-700">
                    Available Space
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {SPACE_OPTIONS.map((space) => {
                      const active = form.availableSpace === space;
                      return (
                        <button
                          key={space}
                          type="button"
                          onClick={() => handleChange('availableSpace', space)}
                          className={`min-h-[44px] rounded-xl border text-xs font-bold transition active:scale-95 ${
                            active
                              ? 'border-garden-600 bg-garden-600 text-white shadow-sm'
                              : 'border-slate-200 bg-surface-50 text-slate-600 hover:border-garden-300'
                          }`}
                        >
                          {space}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="consult-message" className="text-xs font-bold text-slate-700">
                      Message
                    </label>
                    <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                      {form.message.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="consult-message"
                    rows={3}
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Tell us what you'd love to grow or any questions about setup..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-garden-500 focus:bg-white focus:ring-2 focus:ring-garden-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-garden-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-garden-600/25 transition hover:bg-garden-700 active:scale-[0.98] disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Consultation Request
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
