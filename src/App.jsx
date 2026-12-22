import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  checkBackendHealth,
  getHydroponicsStatus,
  getSensorData,
  resetDemoState,
  syncDemoStoreSnapshot,
  toggleIrrigation,
  updateSettings,
} from './services/gardenApi.js';
import {
  MAX_NOTIFICATIONS,
  appendBoundedNotification,
  deriveNutrientStatus,
  indexSensorsById,
} from './data/demoData.js';
import { PACKAGE_MAP } from './data/packages.js';
import { ProductSelectionPage } from './components/ProductSelectionPage.jsx';
import { Header } from './components/Header.jsx';
import { BottomNav, SidebarNav, getNavItemsForPackage } from './components/Navigation.jsx';
import { SkeletonLoader } from './components/SkeletonLoader.jsx';
import { NotificationDrawer } from './components/NotificationDrawer.jsx';
import { Toast } from './components/Toast.jsx';

// Code-split dashboard modules so the initial Product Selection page stays fast and lean
const SoilDashboard = lazy(() =>
  import('./components/SoilDashboard.jsx').then((m) => ({ default: m.SoilDashboard }))
);
const HydroponicsDashboard = lazy(() =>
  import('./components/HydroponicsDashboard.jsx').then((m) => ({ default: m.HydroponicsDashboard }))
);
const OverviewPanel = lazy(() =>
  import('./components/OverviewPanel.jsx').then((m) => ({ default: m.OverviewPanel }))
);
const SoilFarmingPanel = lazy(() =>
  import('./components/SoilFarmingPanel.jsx').then((m) => ({ default: m.SoilFarmingPanel }))
);
const HydroponicsPanel = lazy(() =>
  import('./components/HydroponicsPanel.jsx').then((m) => ({ default: m.HydroponicsPanel }))
);
const MoistureChart = lazy(() =>
  import('./components/MoistureChart.jsx').then((m) => ({ default: m.MoistureChart }))
);
const HydroHistoryChart = lazy(() =>
  import('./components/HydroHistoryChart.jsx').then((m) => ({ default: m.HydroHistoryChart }))
);

const STORAGE_KEY_PKG = 'smartfarm_selected_package_v1';
const VALID_PACKAGE_IDS = new Set(['soil', 'hydro', 'complete']);

function readSavedPackage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_PKG);
    return saved && VALID_PACKAGE_IDS.has(saved) ? saved : 'complete';
  } catch {
    return 'complete';
  }
}

export default function App() {
  const [view, setView] = useState('selection');
  const [selectedPackageId, setSelectedPackageId] = useState(readSavedPackage);
  const [activeTab, setActiveTab] = useState('overview');

  const [state, setState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ ok: false, database: 'browser-demo-only' });
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Refs for cleanup & concurrency/double-tap guards
  const toastTimerRef = useRef(null);
  const consultScrollTimerRef = useRef(null);
  const thresholdDebounceRef = useRef(null);
  const isTogglingPumpRef = useRef(false);
  const isResettingRef = useRef(false);
  const stateRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Persist package choice safely
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_PKG, selectedPackageId);
    } catch {
      // Ignore storage quota/privacy mode failures
    }
  }, [selectedPackageId]);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const addNotification = useCallback((prev, { type = 'info', category = 'soil', title, message }) => {
    const newItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      category,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };
    return appendBoundedNotification(prev.notifications, newItem, MAX_NOTIFICATIONS);
  }, []);

  const loadGardenData = useCallback(async ({ initial = false, signal } = {}) => {
    try {
      setError(null);
      if (initial) setIsLoading(true);
      else setIsRefreshing(true);
      const data = await getSensorData({ simulateDelay: initial ? 260 : 220, signal });
      if (!data) return; // Aborted
      setState(data);
      if (!initial) showToast('Simulated sensor readings refreshed.', 'success');
    } catch (err) {
      if (!signal?.aborted) {
        setError(err.message || 'Failed to load garden telemetry.');
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [showToast]);

  useEffect(() => {
    const controller = new AbortController();
    loadGardenData({ initial: true, signal: controller.signal });
    checkBackendHealth({ signal: controller.signal }).then((res) => {
      if (!controller.signal.aborted) setBackendStatus(res);
    });

    return () => {
      controller.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (consultScrollTimerRef.current) clearTimeout(consultScrollTimerRef.current);
      if (thresholdDebounceRef.current) clearTimeout(thresholdDebounceRef.current);
    };
  }, [loadGardenData]);

  // Sync local demo store snapshot on meaningful state updates
  useEffect(() => {
    if (state) syncDemoStoreSnapshot(state);
  }, [state]);

  // Ensure activeTab is always valid for the selected package
  useEffect(() => {
    const allowed = PACKAGE_MAP[selectedPackageId]?.dashboardTabs || ['overview'];
    if (!allowed.includes(activeTab)) {
      setActiveTab('overview');
    }
  }, [selectedPackageId, activeTab]);

  // Refresh hydroponics status cleanly with AbortController on tab change
  useEffect(() => {
    if (view !== 'dashboard' || activeTab !== 'hydro' || !stateRef.current) return;
    const controller = new AbortController();
    getHydroponicsStatus({ simulateDelay: 100, signal: controller.signal }).then((hydro) => {
      if (!hydro || controller.signal.aborted) return;
      setState((prev) =>
        prev
          ? {
              ...prev,
              meta: { ...prev.meta, lastUpdated: hydro.lastUpdated || prev.meta.lastUpdated },
              hydroponics: {
                ...prev.hydroponics,
                waterLevel: hydro.waterLevel ?? prev.hydroponics.waterLevel,
                ph: hydro.ph ?? prev.hydroponics.ph,
                tds: hydro.tds ?? prev.hydroponics.tds,
                airPumpOn: hydro.airPumpOn ?? prev.hydroponics.airPumpOn,
                nutrientTankStatus: hydro.nutrientTankStatus ?? prev.hydroponics.nutrientTankStatus,
                nutrientLevelA: hydro.nutrientLevelA ?? prev.hydroponics.nutrientLevelA,
                nutrientLevelB: hydro.nutrientLevelB ?? prev.hydroponics.nutrientLevelB,
                lowWaterAlertSimulated:
                  hydro.lowWaterAlertSimulated ?? prev.hydroponics.lowWaterAlertSimulated,
                lastChecked: hydro.lastChecked ?? prev.hydroponics.lastChecked,
              },
            }
          : prev
      );
    });
    return () => controller.abort();
  }, [view, activeTab]);

  // Active soil irrigation simulation loop (cleans up automatically when pump stops/unmounts)
  const isPumpRunning = Boolean(state?.soil?.pumpOn);
  useEffect(() => {
    if (!isPumpRunning) return;
    const timer = setInterval(() => {
      setState((prev) => {
        if (!prev || !prev.soil.pumpOn) return prev;
        const targetId = prev.soil.selectedSensorId;
        const currentTank = Number(prev.soil.waterTankLevel) || 0;

        if (currentTank <= 0) {
          return {
            ...prev,
            meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
            soil: { ...prev.soil, pumpOn: false, waterTankLevel: 0 },
            notifications: addNotification(prev, {
              type: 'danger',
              category: 'soil',
              title: 'Pump Stopped — Empty Tank',
              message: 'Simulated irrigation stopped because the water tank reached 0%.',
            }),
          };
        }

        const nextTank = Math.max(0, currentTank - 2);
        let reachedMax = false;
        let zoneName = '';
        let newMoisture = 0;

        const nextSensors = prev.soil.sensors.map((sensor) => {
          if (sensor.id !== targetId) return sensor;
          const bumped = Math.min(95, (Number(sensor.moisture) || 0) + 3);
          zoneName = sensor.name;
          newMoisture = bumped;
          if (bumped >= 95) reachedMax = true;
          return { ...sensor, moisture: bumped };
        });

        const s1 = Math.round(nextSensors[0]?.moisture ?? 0);
        const s2 = Math.round(nextSensors[1]?.moisture ?? 0);

        const nextHistory24h = prev.charts.history24h.map((pt, idx, arr) =>
          idx === arr.length - 1 ? { ...pt, sensor1: s1, sensor2: s2 } : pt
        );
        const nextHistory7d = prev.charts.history7d.map((pt, idx, arr) =>
          idx === arr.length - 1 ? { ...pt, sensor1: s1, sensor2: s2 } : pt
        );

        let nextNotifications = prev.notifications;
        if (nextTank === 0) {
          nextNotifications = addNotification(prev, {
            type: 'danger',
            category: 'soil',
            title: 'Water Tank Depleted (Demo)',
            message: 'Simulated pump stopped automatically at 0% tank level.',
          });
        } else if (reachedMax) {
          nextNotifications = addNotification(prev, {
            type: 'success',
            category: 'soil',
            title: `${zoneName} Fully Hydrated`,
            message: `Simulated moisture reached ${newMoisture}%. Pump paused automatically.`,
          });
        }

        return {
          ...prev,
          meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
          soil: {
            ...prev.soil,
            pumpOn: reachedMax || nextTank === 0 ? false : true,
            waterTankLevel: nextTank,
            sensors: nextSensors,
          },
          charts: {
            ...prev.charts,
            history24h: nextHistory24h,
            history7d: nextHistory7d,
          },
          notifications: nextNotifications,
        };
      });
    }, 1100);
    return () => clearInterval(timer);
  }, [isPumpRunning, addNotification]);

  // Navigation handlers
  const handleSelectPackage = useCallback((pkgId) => {
    if (VALID_PACKAGE_IDS.has(pkgId)) setSelectedPackageId(pkgId);
  }, []);

  const handleOpenDashboard = useCallback((pkgId) => {
    if (VALID_PACKAGE_IDS.has(pkgId)) {
      setSelectedPackageId(pkgId);
      setActiveTab('overview');
      setView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBackToPackages = useCallback(() => {
    setView('selection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRequestConsultationFromDashboard = useCallback(() => {
    setView('selection');
    if (consultScrollTimerRef.current) clearTimeout(consultScrollTimerRef.current);
    consultScrollTimerRef.current = setTimeout(() => {
      document.getElementById('consultation')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);

  // Stable toggle pump handler reading latest snapshot via ref + double-click guard
  const handleTogglePump = useCallback(async () => {
    const current = stateRef.current;
    if (!current || isTogglingPumpRef.current) return;

    isTogglingPumpRef.current = true;
    try {
      const desired = !current.soil.pumpOn;
      const sensorMap = indexSensorsById(current.soil.sensors);
      const selectedSensor = sensorMap.get(current.soil.selectedSensorId) || current.soil.sensors[0];
      if (!selectedSensor) return;

      const res = await toggleIrrigation({
        pumpOn: desired,
        sensorId: selectedSensor.id,
        source: 'manual',
      });

      if (!res.ok && res.reason === 'WATER_TANK_EMPTY') {
        showToast('Water tank is empty! Refill the demo tank first.', 'warning');
        setState((prev) =>
          prev
            ? {
                ...prev,
                notifications: addNotification(prev, {
                  type: 'warning',
                  category: 'soil',
                  title: 'Cannot Start Pump',
                  message: 'Simulated water tank is empty (0%). Tap Refill Tank first.',
                }),
              }
            : prev
        );
        return;
      }

      if (!res.ok) {
        showToast(res.error || 'Could not update pump status.', 'warning');
        return;
      }

      setState((prev) =>
        prev
          ? {
              ...prev,
              meta: { ...prev.meta, lastUpdated: res.lastUpdated || new Date().toISOString() },
              soil: {
                ...prev.soil,
                pumpOn: res.pumpOn,
                lastIrrigationAt: res.lastIrrigationAt || prev.soil.lastIrrigationAt,
              },
              notifications: addNotification(prev, {
                type: res.pumpOn ? 'info' : 'success',
                category: 'soil',
                title: res.pumpOn
                  ? `Simulated Pump ON (${selectedSensor.name})`
                  : 'Simulated Pump Turned OFF',
                message: res.pumpOn
                  ? 'Simulating water flow and rising soil moisture. No real pump controlled.'
                  : `Irrigation paused. ${selectedSensor.name} moisture is ${Math.round(selectedSensor.moisture)}%.`,
              }),
            }
          : prev
      );

      showToast(
        res.pumpOn
          ? `Demo pump ON — simulating irrigation for ${selectedSensor.name}.`
          : 'Demo irrigation pump turned OFF.',
        res.pumpOn ? 'info' : 'success'
      );
    } finally {
      isTogglingPumpRef.current = false;
    }
  }, [addNotification, showToast]);

  const handleToggleAutoWatering = useCallback(async (nextAuto) => {
    const res = await updateSettings({ autoWatering: nextAuto });
    if (!res.ok) {
      showToast(res.error || 'Could not update auto watering setting.', 'warning');
      return;
    }
    setState((prev) =>
      prev
        ? {
            ...prev,
            meta: { ...prev.meta, lastUpdated: res.lastUpdated || new Date().toISOString() },
            soil: { ...prev.soil, autoWatering: nextAuto },
            notifications: addNotification(prev, {
              type: nextAuto ? 'success' : 'warning',
              category: 'soil',
              title: `Automatic Watering ${nextAuto ? 'Enabled' : 'Paused'}`,
              message: nextAuto
                ? `Monitoring soil against the ${prev.soil.threshold}% threshold (demo mode).`
                : 'Automatic watering disabled. Use manual demo pump control instead.',
            }),
          }
        : prev
    );
    showToast(`Automatic watering ${nextAuto ? 'enabled' : 'turned OFF'}.`, nextAuto ? 'success' : 'warning');
  }, [addNotification, showToast]);

  // Debounced threshold PATCH so dragging the slider stays buttery without API spam
  const handleChangeThreshold = useCallback((rawValue) => {
    const nextThreshold = Math.max(20, Math.min(75, Math.round(Number(rawValue) || 40)));
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
        soil: { ...prev.soil, threshold: nextThreshold },
        charts: {
          ...prev.charts,
          history24h: prev.charts.history24h.map((pt) => ({ ...pt, threshold: nextThreshold })),
          history7d: prev.charts.history7d.map((pt) => ({ ...pt, threshold: nextThreshold })),
        },
      };
    });

    if (thresholdDebounceRef.current) clearTimeout(thresholdDebounceRef.current);
    thresholdDebounceRef.current = setTimeout(() => {
      updateSettings({ threshold: nextThreshold });
    }, 250);
  }, []);

  const handleSelectSensor = useCallback(async (sensorId) => {
    setState((prev) => (prev ? { ...prev, soil: { ...prev.soil, selectedSensorId: sensorId } } : prev));
    await updateSettings({ selectedSensorId: sensorId });
  }, []);

  const handleRefillTank = useCallback(() => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
            soil: { ...prev.soil, waterTankLevel: 100 },
            notifications: addNotification(prev, {
              type: 'success',
              category: 'soil',
              title: 'Water Tank Refilled (Demo)',
              message: 'Simulated irrigation water tank restored to 100% (50 L).',
            }),
          }
        : prev
    );
    showToast('Simulated water tank refilled to 100%.', 'success');
  }, [addNotification, showToast]);

  const handleToggleAirPump = useCallback(async (nextOn) => {
    const res = await updateSettings({ airPumpOn: nextOn });
    if (!res.ok) {
      showToast(res.error || 'Could not toggle air pump.', 'warning');
      return;
    }
    setState((prev) =>
      prev
        ? {
            ...prev,
            meta: { ...prev.meta, lastUpdated: res.lastUpdated || new Date().toISOString() },
            hydroponics: { ...prev.hydroponics, airPumpOn: nextOn },
            notifications: addNotification(prev, {
              type: nextOn ? 'info' : 'warning',
              category: 'hydro',
              title: `Hydro Air Pump ${nextOn ? 'ON' : 'OFF'}`,
              message: nextOn
                ? 'Simulated reservoir oxygenation resumed.'
                : 'Simulated air pump paused.',
            }),
          }
        : prev
    );
    showToast(`Hydroponics air pump turned ${nextOn ? 'ON' : 'OFF'}.`, nextOn ? 'info' : 'warning');
  }, [addNotification, showToast]);

  const handleSimulateLowWater = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const nextWater = 14;
      const nextA = 22;
      const nextB = 18;
      const nextPh = 6.8;
      const nextTds = 1120;
      const updateLastPoint = (arr) =>
        arr.map((pt, idx) =>
          idx === arr.length - 1 ? { ...pt, waterLevel: nextWater, ph: nextPh, tds: nextTds } : pt
        );

      return {
        ...prev,
        meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
        hydroponics: {
          ...prev.hydroponics,
          waterLevel: nextWater,
          ph: nextPh,
          tds: nextTds,
          nutrientLevelA: nextA,
          nutrientLevelB: nextB,
          nutrientTankStatus: deriveNutrientStatus(nextWater, nextA, nextB),
          lowWaterAlertSimulated: true,
        },
        charts: {
          ...prev.charts,
          hydroHistory24h: updateLastPoint(prev.charts.hydroHistory24h),
          hydroHistory7d: updateLastPoint(prev.charts.hydroHistory7d),
        },
        notifications: addNotification(prev, {
          type: 'danger',
          category: 'hydro',
          title: 'Low-Water Alert (Simulated)',
          message: 'Reservoir dropped to 14%. Nutrient tank needs refill; pH/TDS drifted.',
        }),
      };
    });
    showToast('Simulated low-water alert triggered!', 'warning');
  }, [addNotification, showToast]);

  const handleRestoreHydroNormal = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const nextWater = 78;
      const nextA = 82;
      const nextB = 79;
      const nextPh = 6.1;
      const nextTds = 820;
      const updateLastPoint = (arr) =>
        arr.map((pt, idx) =>
          idx === arr.length - 1 ? { ...pt, waterLevel: nextWater, ph: nextPh, tds: nextTds } : pt
        );

      return {
        ...prev,
        meta: { ...prev.meta, lastUpdated: new Date().toISOString() },
        hydroponics: {
          ...prev.hydroponics,
          waterLevel: nextWater,
          ph: nextPh,
          tds: nextTds,
          nutrientLevelA: nextA,
          nutrientLevelB: nextB,
          airPumpOn: true,
          nutrientTankStatus: deriveNutrientStatus(nextWater, nextA, nextB),
          lowWaterAlertSimulated: false,
        },
        charts: {
          ...prev.charts,
          hydroHistory24h: updateLastPoint(prev.charts.hydroHistory24h),
          hydroHistory7d: updateLastPoint(prev.charts.hydroHistory7d),
        },
        notifications: addNotification(prev, {
          type: 'success',
          category: 'hydro',
          title: 'Hydroponics Restored to Normal',
          message: 'Simulated reservoir restored to 78%, pH 6.1, TDS 820 ppm.',
        }),
      };
    });
    showToast('Hydroponics restored to normal simulated levels.', 'success');
  }, [addNotification, showToast]);

  const handleResetDemo = useCallback(async () => {
    if (isResettingRef.current) return;
    isResettingRef.current = true;
    try {
      setIsRefreshing(true);
      const fresh = await resetDemoState();
      setState(fresh);
      showToast('Demo reset to default simulated values.', 'success');
    } finally {
      setIsRefreshing(false);
      isResettingRef.current = false;
    }
  }, [showToast]);

  // Scoped notification bulk actions (only affects current package's notifications!)
  const handleMarkAllRead = useCallback(() => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) =>
              selectedPackageId === 'complete' || n.category === selectedPackageId
                ? { ...n, read: true }
                : n
            ),
          }
        : prev
    );
  }, [selectedPackageId]);

  const handleMarkRead = useCallback((id) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          }
        : prev
    );
  }, []);

  const handleClearNotifications = useCallback(() => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications:
              selectedPackageId === 'complete'
                ? []
                : prev.notifications.filter((n) => n.category !== selectedPackageId),
          }
        : prev
    );
    showToast('Notification log cleared for this view.', 'info');
  }, [selectedPackageId, showToast]);

  const visibleNotifications = useMemo(
    () =>
      state
        ? state.notifications.filter((n) =>
            selectedPackageId === 'complete' ? true : n.category === selectedPackageId
          )
        : [],
    [state, selectedPackageId]
  );

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  const navItems = useMemo(
    () => getNavItemsForPackage(selectedPackageId),
    [selectedPackageId]
  );

  if (view === 'selection') {
    return (
      <>
        <ProductSelectionPage
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
          onOpenDashboard={handleOpenDashboard}
          backendStatus={backendStatus}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  const currentPkg = PACKAGE_MAP[selectedPackageId] || PACKAGE_MAP.complete;

  return (
    <div className="min-h-screen lg:pl-64">
      <SidebarNav
        selectedPackageId={selectedPackageId}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onBackToPackages={handleBackToPackages}
        onRequestConsultation={handleRequestConsultationFromDashboard}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotifOpen(true)}
        pumpOn={state?.soil?.pumpOn}
        airPumpOn={state?.hydroponics?.airPumpOn}
        autoWatering={state?.soil?.autoWatering}
      />

      <Header
        gardenName={currentPkg.name}
        selectedPackageId={selectedPackageId}
        lastUpdated={state?.meta?.lastUpdated}
        unreadCount={unreadCount}
        isRefreshing={isRefreshing}
        onBackToPackages={handleBackToPackages}
        onSwitchPackage={(nextPkg) => {
          setSelectedPackageId(nextPkg);
          setActiveTab('overview');
          showToast(`Switched to ${PACKAGE_MAP[nextPkg].name}.`, 'info');
        }}
        onRefresh={() => loadGardenData({ initial: false })}
        onReset={handleResetDemo}
        onOpenNotifications={() => setNotifOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pb-12">
        <div className="mb-5 hidden sm:flex items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-garden-100 bg-white p-1 shadow-sm" role="tablist">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-bold transition ${
                    isActive
                      ? 'bg-garden-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-garden-50 hover:text-garden-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRequestConsultationFromDashboard}
            className="text-xs font-bold text-garden-700 hover:underline"
          >
            Want this setup for your home? Request Consultation →
          </button>
        </div>

        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-bold text-rose-800">{error}</p>
            <button
              type="button"
              onClick={() => loadGardenData({ initial: true })}
              className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Retry Demo Load
            </button>
          </div>
        )}

        {(isLoading || (!state && !error)) && <SkeletonLoader />}

        {!isLoading && state && (
          <Suspense fallback={<SkeletonLoader />}>
            {selectedPackageId === 'soil' && (
              <SoilDashboard
                state={state}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                onSelectSensor={handleSelectSensor}
                onToggleAutoWatering={handleToggleAutoWatering}
                onTogglePump={handleTogglePump}
                onChangeThreshold={handleChangeThreshold}
                onRefillTank={handleRefillTank}
              />
            )}

            {selectedPackageId === 'hydro' && (
              <HydroponicsDashboard
                state={state}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                onToggleAirPump={handleToggleAirPump}
                onSimulateLowWater={handleSimulateLowWater}
                onRestoreNormal={handleRestoreHydroNormal}
              />
            )}

            {selectedPackageId === 'complete' && (
              <>
                {activeTab === 'overview' && (
                  <OverviewPanel
                    state={state}
                    onNavigate={setActiveTab}
                    onTogglePump={handleTogglePump}
                    onToggleAutoWatering={handleToggleAutoWatering}
                    onToggleAirPump={handleToggleAirPump}
                    onSelectSensor={handleSelectSensor}
                  />
                )}

                {activeTab === 'soil' && (
                  <div className="space-y-5">
                    <SoilFarmingPanel
                      soil={state.soil}
                      onSelectSensor={handleSelectSensor}
                      onToggleAutoWatering={handleToggleAutoWatering}
                      onTogglePump={handleTogglePump}
                      onChangeThreshold={handleChangeThreshold}
                      onRefillTank={handleRefillTank}
                    />
                    <MoistureChart
                      history24h={state.charts.history24h}
                      history7d={state.charts.history7d}
                      sensors={state.soil.sensors}
                      threshold={state.soil.threshold}
                      compact
                    />
                  </div>
                )}

                {activeTab === 'hydro' && (
                  <div className="space-y-5">
                    <HydroponicsPanel
                      hydroponics={state.hydroponics}
                      onToggleAirPump={handleToggleAirPump}
                      onSimulateLowWater={handleSimulateLowWater}
                      onRestoreNormal={handleRestoreHydroNormal}
                    />
                    <HydroHistoryChart
                      history24h={state.charts.hydroHistory24h}
                      history7d={state.charts.hydroHistory7d}
                      compact
                    />
                  </div>
                )}

                {activeTab === 'charts' && (
                  <div className="space-y-5 animate-fade-in-up">
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                        Combined Garden Analytics
                      </h2>
                      <p className="text-xs font-medium text-slate-500">
                        Simulated historical charts for both Soil Farming and Hydroponics.
                      </p>
                    </div>
                    <MoistureChart
                      history24h={state.charts.history24h}
                      history7d={state.charts.history7d}
                      sensors={state.soil.sensors}
                      threshold={state.soil.threshold}
                    />
                    <HydroHistoryChart
                      history24h={state.charts.hydroHistory24h}
                      history7d={state.charts.hydroHistory7d}
                    />
                  </div>
                )}
              </>
            )}

            <footer className="mt-8 border-t border-garden-100/80 pt-5 text-center text-[11px] font-medium text-slate-400">
              {currentPkg.name} · <strong className="text-slate-600">DEMO MODE – SIMULATED DATA</strong> · No real sensors or pumps are connected.
            </footer>
          </Suspense>
        )}
      </main>

      <BottomNav
        selectedPackageId={selectedPackageId}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotifOpen(true)}
      />

      <NotificationDrawer
        isOpen={notifOpen}
        packageId={selectedPackageId}
        notifications={visibleNotifications}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={handleMarkAllRead}
        onMarkRead={handleMarkRead}
        onClearAll={handleClearNotifications}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
