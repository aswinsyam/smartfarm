import React from 'react';
import {
  ArrowRight,
  Check,
  Cpu,
  FlaskConical,
  Layers,
  Minus,
  ShieldCheck,
  Sprout,
  Waves,
} from 'lucide-react';
import { COMPARISON_ROWS, FARMING_PACKAGES } from '../data/packages.js';
import { ConsultationSection } from './ConsultationForm.jsx';

const ACCENT_STYLES = {
  emerald: {
    badge: 'bg-garden-50 text-garden-800 border-garden-200',
    iconBg: 'bg-garden-600 text-white',
    cta: 'bg-garden-600 hover:bg-garden-700 text-white shadow-garden-600/25',
    ring: 'hover:border-garden-400',
    selectedRing: 'border-garden-600 ring-2 ring-garden-500/25',
    check: 'bg-garden-100 text-garden-700',
    icon: Sprout,
  },
  sky: {
    badge: 'bg-sky-50 text-sky-800 border-sky-200',
    iconBg: 'bg-sky-600 text-white',
    cta: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/25',
    ring: 'hover:border-sky-400',
    selectedRing: 'border-sky-600 ring-2 ring-sky-500/25',
    check: 'bg-sky-100 text-sky-700',
    icon: Waves,
  },
  forest: {
    badge: 'bg-emerald-900 text-garden-100 border-emerald-800',
    iconBg: 'bg-gradient-to-br from-garden-700 to-sky-600 text-white',
    cta: 'bg-gradient-to-r from-garden-700 to-emerald-600 hover:from-garden-800 hover:to-emerald-700 text-white shadow-garden-800/25',
    ring: 'hover:border-emerald-500',
    selectedRing: 'border-emerald-700 ring-2 ring-emerald-500/25',
    check: 'bg-emerald-100 text-emerald-800',
    icon: Layers,
  },
};

export function ProductSelectionPage({
  selectedPackageId,
  onSelectPackage,
  onOpenDashboard,
  backendStatus,
}) {
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectedPkg = FARMING_PACKAGES.find((p) => p.id === selectedPackageId);

  return (
    <div className="min-h-screen">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-garden-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-garden-600 to-garden-800 text-white shadow-md shadow-garden-700/20">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                My Smart Garden
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-garden-700">
                Modular AgriTech Suite
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-bold text-slate-600 md:flex">
            <button type="button" onClick={() => scrollToSection('packages')} className="hover:text-garden-700 transition">
              Systems
            </button>
            <button type="button" onClick={() => scrollToSection('compare')} className="hover:text-garden-700 transition">
              Compare Options
            </button>
            <button type="button" onClick={() => scrollToSection('consultation')} className="hover:text-garden-700 transition">
              Consultation
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <FlaskConical className="h-3 w-3" />
              DEMO MODE
            </span>
            <button
              type="button"
              onClick={() => scrollToSection('consultation')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-garden-600 px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-garden-700 active:scale-95"
            >
              Consult Us
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-16 px-4 pt-8 pb-20 sm:px-6 sm:pt-12 lg:px-8 lg:space-y-20">
        {/* Hero Section */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6 animate-fade-in-up">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-garden-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-garden-800 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-garden-600" />
              Choose Soil, Hydroponics, or Both — Zero Bundling Required
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              One Garden.
              <br />
              <span className="bg-gradient-to-r from-garden-700 via-emerald-600 to-sky-600 bg-clip-text text-transparent">
                Your Choice.
              </span>
              <br />
              Smarter Farming.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Pick the exact growing system that fits your balcony, terrace, or backyard. Explore interactive simulated dashboards for each system independently—no login and no physical hardware required.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('packages')}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-garden-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-garden-600/25 transition hover:bg-garden-700 active:scale-[0.98]"
              >
                Choose Your System
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenDashboard('complete')}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-garden-300 hover:bg-garden-50 active:scale-[0.98]"
              >
                Try Live Demo Dashboard
              </button>
            </div>

            {/* Honest Technical Stack Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1">
                <Cpu className="h-3.5 w-3.5 text-garden-600" />
                ESP32-Ready Architecture
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1">
                PERN Stack ({backendStatus?.database === 'connected' ? 'PostgreSQL Connected' : 'Demo Mode Ready'})
              </span>
            </div>
          </div>

          {/* Hero Visual Collage with Subtle 3D Depth */}
          <div className="relative lg:col-span-6">
            <div className="group relative mx-auto max-w-xl [perspective:1200px]">
              {/* Soft glow behind */}
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-garden-200/60 via-emerald-100/40 to-sky-200/50 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-2.5 shadow-2xl shadow-garden-950/15 transition-transform duration-500 ease-out group-hover:[transform:rotateY(-2deg)_rotateX(1.5deg)]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                  <img
                    src="/images/complete-system.jpg"
                    alt="Modern sunlit terrace combining soil grow bags with drip irrigation and a compact hydroponics tower"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />

                  {/* Top floating pill */}
                  <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-slate-900 shadow-md backdrop-blur-sm">
                    <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
                    DEMO MODE – Simulated Data
                  </div>

                  {/* Bottom floating 3D metric pills */}
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/40 bg-white/88 px-3 py-2 shadow-lg backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-garden-800">Soil Bed A</p>
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums">56% <span className="text-[10px] font-semibold text-garden-700">Normal</span></p>
                    </div>
                    <div className="rounded-2xl border border-white/40 bg-white/88 px-3 py-2 shadow-lg backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Hydro Tank</p>
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums">78% <span className="text-[10px] font-semibold text-sky-700">Optimal</span></p>
                    </div>
                    <div className="hidden sm:block rounded-2xl border border-white/40 bg-white/88 px-3 py-2 shadow-lg backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">pH (Sim.)</p>
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums">6.1 <span className="text-[10px] font-semibold text-garden-700">pH</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active Package Summary Banner (when returning from a dashboard) */}
        {selectedPkg && (
          <div className="flex flex-col gap-4 rounded-3xl border border-garden-200 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-garden-100 text-garden-700">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-garden-700">
                  Selected Package
                </p>
                <p className="text-base font-extrabold text-slate-900">
                  {selectedPkg.name}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedPkg.bestFor}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenDashboard(selectedPkg.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-garden-600 px-5 text-xs font-extrabold text-white shadow-sm transition hover:bg-garden-700 active:scale-95"
              >
                Open {selectedPkg.shortName} Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('consultation')}
                className="inline-flex min-h-[44px] items-center rounded-2xl border border-slate-200 bg-surface-50 px-4 text-xs font-bold text-slate-700 transition hover:border-garden-300"
              >
                Request Consultation
              </button>
            </div>
          </div>
        )}

        {/* Product Selection Section */}
        <section id="packages" className="scroll-mt-24 space-y-8">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-garden-100 px-3.5 py-1 text-xs font-bold text-garden-800">
              Independent Modular Systems
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Choose the System Built for Your Space
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              Each system works completely on its own. Select any option below to inspect its dedicated interactive dashboard demo.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {FARMING_PACKAGES.map((pkg, index) => {
              const style = ACCENT_STYLES[pkg.accent];
              const Icon = style.icon;
              const isSelected = selectedPackageId === pkg.id;

              return (
                <article
                  key={pkg.id}
                  onClick={() => onSelectPackage(pkg.id)}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectPackage(pkg.id);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`${pkg.name} package card`}
                  className={`group flex flex-col overflow-hidden rounded-[2rem] border bg-white shadow-card transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-garden-600 hover:-translate-y-1.5 hover:shadow-card-hover ${
                    isSelected ? style.selectedRing : `border-slate-200/80 ${style.ring}`
                  }`}
                >
                  {/* Card Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-100">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />

                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm ${style.badge}`}
                      >
                        Option {index + 1} · {pkg.badge}
                      </span>
                    </div>

                    {isSelected && (
                      <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-garden-800 shadow-md">
                        <Check className="h-3.5 w-3.5 text-garden-600" />
                        Selected
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${style.iconBg}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                          {pkg.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                          {pkg.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-slate-600">
                      {pkg.description}
                    </p>

                    <ul className="mt-5 flex-1 space-y-2.5">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${style.check}`}>
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 pt-5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDashboard(pkg.id);
                        }}
                        className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-extrabold shadow-lg transition active:scale-[0.98] ${style.cta}`}
                      >
                        {pkg.cta}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* System Comparison Matrix */}
        <section id="compare" className="scroll-mt-24 rounded-[2rem] border border-garden-100 bg-white p-5 shadow-card sm:p-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Compare What&apos;s Included
              </h2>
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                Pick only the capabilities you need—every option runs independently.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              Demo features only · No hardware bundled
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Capability</th>
                  <th className="py-3 px-4 text-center text-garden-800">Soil Farming</th>
                  <th className="py-3 px-4 text-center text-sky-800">Hydroponics</th>
                  <th className="py-3 pl-4 text-center text-emerald-900">Complete System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-surface-50/80 transition">
                    <td className="py-3.5 pr-4 font-semibold text-slate-700">{row.label}</td>
                    {['soil', 'hydro', 'complete'].map((col) => (
                      <td key={col} className="py-3.5 px-4 text-center">
                        {row[col] ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-garden-100 text-garden-700">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            <Minus className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Final CTA & Consultation Form */}
        <ConsultationSection defaultSystem={selectedPackageId || 'complete'} />
      </main>

      <footer className="border-t border-garden-100 bg-white/70 py-6 text-center text-xs font-medium text-slate-500">
        My Smart Garden · <strong className="text-slate-700">DEMO MODE – SIMULATED DATA</strong> · No real hardware connected.
      </footer>
    </div>
  );
}
