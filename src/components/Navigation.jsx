import React from 'react';
import {
  ArrowLeft,
  Bell,
  Cpu,
  Droplets,
  LayoutDashboard,
  LineChart,
  MessageSquare,
  Sprout,
  Waves,
} from 'lucide-react';
import { PACKAGE_MAP } from '../data/packages.js';

export const ALL_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'soil', label: 'Soil Farm', shortLabel: 'Soil', icon: Sprout },
  { id: 'hydro', label: 'Hydroponics', shortLabel: 'Hydro', icon: Waves },
  { id: 'charts', label: 'Charts', shortLabel: 'Charts', icon: LineChart },
];

export function getNavItemsForPackage(packageId = 'complete') {
  const pkg = PACKAGE_MAP[packageId] || PACKAGE_MAP.complete;
  return ALL_NAV_ITEMS.filter((item) => pkg.dashboardTabs.includes(item.id));
}

export function SidebarNav({
  selectedPackageId = 'complete',
  activeTab,
  onSelectTab,
  onBackToPackages,
  onRequestConsultation,
  unreadCount = 0,
  onOpenNotifications,
  pumpOn = false,
  airPumpOn = false,
  autoWatering = false,
}) {
  const navItems = getNavItemsForPackage(selectedPackageId);
  const pkg = PACKAGE_MAP[selectedPackageId] || PACKAGE_MAP.complete;
  const showSoilStatus = selectedPackageId === 'soil' || selectedPackageId === 'complete';
  const showHydroStatus = selectedPackageId === 'hydro' || selectedPackageId === 'complete';

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col border-r border-garden-100 bg-white">
      {/* Brand header */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-garden-600 to-garden-800 text-white shadow-md shadow-garden-600/20">
          <Sprout className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">
            My Smart Garden
          </p>
          <p className="truncate text-[11px] font-bold text-garden-700">
            {pkg.shortName}
          </p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'bg-garden-600 text-white shadow-sm shadow-garden-600/25'
                  : 'text-slate-600 hover:bg-garden-50 hover:text-garden-800'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-garden-600'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenNotifications}
          className="group flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-garden-50 hover:text-garden-800"
        >
          <span className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-slate-400 group-hover:text-garden-600" />
            <span>Notifications</span>
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="my-3 border-t border-slate-100" />

        <button
          type="button"
          onClick={onBackToPackages}
          className="group flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4 text-slate-400 group-hover:text-slate-700" />
          <span>Change System Package</span>
        </button>

        <button
          type="button"
          onClick={onRequestConsultation}
          className="group flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-bold text-garden-700 bg-garden-50/80 border border-garden-200/70 transition hover:bg-garden-100"
        >
          <MessageSquare className="h-4 w-4 text-garden-600" />
          <span>Request Consultation</span>
        </button>
      </nav>

      {/* ESP32 Demo Summary */}
      <div className="p-4 border-t border-slate-100">
        <div className="rounded-2xl bg-garden-50/80 border border-garden-200/70 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-garden-800">
              <Cpu className="h-3.5 w-3.5" />
              ESP32 Adapter
            </span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              DEMO
            </span>
          </div>

          <div className="space-y-1 text-xs">
            {showSoilStatus && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Irrigation Pump</span>
                  <span className={`font-bold ${pumpOn ? 'text-garden-700' : 'text-slate-500'}`}>
                    {pumpOn ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Auto Watering</span>
                  <span className={`font-bold ${autoWatering ? 'text-garden-700' : 'text-slate-500'}`}>
                    {autoWatering ? 'AUTO' : 'MANUAL'}
                  </span>
                </div>
              </>
            )}
            {showHydroStatus && (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Hydro Air Pump</span>
                <span className={`font-bold ${airPumpOn ? 'text-sky-700' : 'text-slate-500'}`}>
                  {airPumpOn ? 'ON' : 'OFF'}
                </span>
              </div>
            )}
          </div>

          <p className="flex items-center gap-1 text-[10px] leading-snug text-slate-500 pt-1 border-t border-garden-200/60">
            <Droplets className="h-3 w-3 shrink-0 text-garden-600" />
            Simulated data only. No real hardware connected.
          </p>
        </div>
      </div>
    </aside>
  );
}

export function BottomNav({
  selectedPackageId = 'complete',
  activeTab,
  onSelectTab,
  unreadCount = 0,
  onOpenNotifications,
}) {
  const navItems = getNavItemsForPackage(selectedPackageId);
  const colClass = navItems.length === 3 ? 'grid-cols-4' : 'grid-cols-5';

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-garden-100 bg-white/95 backdrop-blur-lg shadow-nav safe-bottom lg:hidden"
      aria-label="Mobile dashboard navigation"
    >
      <div className={`mx-auto grid max-w-lg ${colClass} px-2 pt-1.5`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition active:scale-95 ${
                isActive ? 'text-garden-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                  isActive ? 'bg-garden-100 text-garden-700' : 'bg-transparent'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span className={`text-[10px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.shortLabel}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-slate-500 transition hover:text-slate-800 active:scale-95"
        >
          <span className="relative flex h-7 w-12 items-center justify-center rounded-full">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-0 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-medium leading-none">Alerts</span>
        </button>
      </div>
    </nav>
  );
}
