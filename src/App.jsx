import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Sun,
  Moon,
  Plus,
  RefreshCw,
  MapPin,
  Map as MapIcon,
  List,
  ShieldCheck,
} from 'lucide-react';
import {
  ZONES,
  VERIFY_THRESHOLD,
  createInitialIncidents,
  CATEGORY_META,
} from './data/incidents';
import HeroPulse from './components/HeroPulse';
import FilterPills from './components/FilterPills';
import ZoneMap from './components/ZoneMap';
import IncidentCard from './components/IncidentCard';
import IncidentDrawer from './components/IncidentDrawer';
import EmptyState from './components/EmptyState';
import SkeletonCard from './components/SkeletonCard';
import ReportModal from './components/ReportModal';
import ToastStack from './components/ToastStack';

const STORAGE_KEY_THEME = 'gridpulse-theme';
const STORAGE_KEY_ZONE = 'gridpulse-my-zone';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [myZoneId, setMyZoneId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ZONE) || 'B';
    } catch {
      return 'B';
    }
  });

  const [incidents, setIncidents] = useState(() => createInitialIncidents());
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedZone, setSelectedZone] = useState('all');
  const [hoveredZone, setHoveredZone] = useState(null);
  const [hoveredIncidentId, setHoveredIncidentId] = useState(null);
  const [activeDrawerId, setActiveDrawerId] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mobileView, setMobileView] = useState('feed'); // 'feed' | 'map'
  const [upgradedIds, setUpgradedIds] = useState({});
  const [subscribedZones, setSubscribedZones] = useState({ B: true });
  const [toasts, setToasts] = useState([]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ZONE, myZoneId);
    } catch {
      // ignore storage errors
    }
  }, [myZoneId]);

  // Live 1-second tick for ETR countdowns
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [{ id, ...toast }, ...prev.slice(0, 2)]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Live counts for story-style pills (scoped to selectedZone when a zone is picked)
  const counts = useMemo(() => {
    const scoped =
      selectedZone === 'all'
        ? incidents
        : incidents.filter((i) => i.zoneId === selectedZone);
    const active = scoped.filter((i) => i.status === 'active');
    return {
      all: active.length,
      power: active.filter((i) => i.category === 'power').length,
      water: active.filter((i) => i.category === 'water').length,
      transit: active.filter((i) => i.category === 'transit').length,
      resolved: scoped.filter((i) => i.status === 'resolved').length,
    };
  }, [incidents, selectedZone]);

  const zoneActiveCounts = useMemo(() => {
    const map = {};
    for (const z of ZONES) {
      map[z.id] = incidents.filter((i) => i.status === 'active' && i.zoneId === z.id).length;
    }
    return map;
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    return incidents
      .filter((i) => (selectedZone === 'all' ? true : i.zoneId === selectedZone))
      .filter((i) => {
        if (selectedCategory === 'all') return i.status === 'active';
        if (selectedCategory === 'resolved') return i.status === 'resolved';
        return i.status === 'active' && i.category === selectedCategory;
      })
      .sort((a, b) => {
        // Put higher urgency/official or newest first
        if (b.tier !== a.tier) return b.tier - a.tier;
        return b.updatedAt - a.updatedAt;
      });
  }, [incidents, selectedZone, selectedCategory]);

  const activeDrawerIncident = useMemo(
    () => incidents.find((i) => i.id === activeDrawerId) || null,
    [incidents, activeDrawerId]
  );

  // Interactive "Me Too" Corroboration with Live Tier 1 -> Tier 2 Upgrade
  const handleCorroborate = useCallback(
    (id) => {
      let upgradedInfo = null;

      setIncidents((prev) =>
        prev.map((item) => {
          if (item.id !== id || item.status === 'resolved') return item;

          const adding = !item.userConfirmed;
          const nextCount = adding
            ? item.corroborations + 1
            : Math.max(1, item.corroborations - 1);

          let nextTier = item.tier;
          let nextStatusPhrase = item.statusPhrase;
          let nextTimeline = item.timeline;

          if (adding && item.tier === 1 && nextCount >= VERIFY_THRESHOLD) {
            nextTier = 2;
            nextStatusPhrase = 'Community verified • Crew notified';
            upgradedInfo = {
              id: item.id,
              title: item.title,
              count: nextCount,
            };
            nextTimeline = [
              ...item.timeline.map((step) =>
                step.state === 'current'
                  ? {
                      ...step,
                      state: 'done',
                      timeLabel: 'Just now',
                      detail: `${nextCount} neighbors confirmed this report.`,
                    }
                  : step
              ),
              {
                id: `t-upg-${Date.now()}`,
                stage: 'Community verified',
                detail: 'Crossed 5 neighbor confirmations — escalated for quick utility check.',
                timeLabel: 'Now',
                state: 'current',
              },
            ];
          } else if (adding && nextTier === 1) {
            const left = VERIFY_THRESHOLD - nextCount;
            nextStatusPhrase = `Needs ${left} more report${left === 1 ? '' : 's'} to verify`;
          }

          return {
            ...item,
            userConfirmed: adding,
            corroborations: nextCount,
            tier: nextTier,
            statusPhrase: nextStatusPhrase,
            timeline: nextTimeline,
            updatedAt: Date.now(),
          };
        })
      );

      if (upgradedInfo) {
        setUpgradedIds((prev) => ({ ...prev, [upgradedInfo.id]: true }));
        setTimeout(() => {
          setUpgradedIds((prev) => {
            const copy = { ...prev };
            delete copy[upgradedInfo.id];
            return copy;
          });
        }, 1600);

        pushToast({
          tone: 'upgrade',
          title: 'Upgraded to Community Verified!',
          message: `${upgradedInfo.count} neighbors confirmed "${upgradedInfo.title}".`,
        });
      }
    },
    [pushToast]
  );

  // Add a brand-new report from the modal
  const handleCreateReport = useCallback(
    ({ category, zoneId, title, location, summary }) => {
      const zone = ZONES.find((z) => z.id === zoneId) || ZONES[0];
      const jitterX = Math.round((Math.random() - 0.5) * 34);
      const jitterY = Math.round((Math.random() - 0.5) * 26);
      const now = Date.now();
      const newIncident = {
        id: `inc-new-${now}`,
        category,
        status: 'active',
        zoneId,
        title,
        location: `${location} • ${zone.neighborhood}`,
        summary,
        tier: 1,
        authority: null,
        corroborations: 1,
        userConfirmed: true,
        affectedHomes: 'Checking scope',
        reportedAt: now,
        updatedAt: now,
        etrTarget: now + 50 * 60 * 1000,
        totalEstimateMins: 50,
        mapPos: {
          x: zone.center.x + jitterX,
          y: zone.center.y + 8 + jitterY,
        },
        statusPhrase: `Needs ${VERIFY_THRESHOLD - 1} more reports to verify`,
        timeline: [
          {
            id: 't-new-1',
            stage: 'Reported by you',
            detail: 'Visible immediately to neighbors in your zone.',
            timeLabel: 'Just now',
            state: 'done',
          },
          {
            id: 't-new-2',
            stage: 'Gathering confirmations',
            detail: '4 more neighbor taps upgrade this to Community Verified.',
            timeLabel: 'Now',
            state: 'current',
          },
          {
            id: 't-new-3',
            stage: 'Utility check',
            detail: 'Automatically queued once verified by neighbors.',
            timeLabel: 'Pending',
            state: 'upcoming',
          },
        ],
      };

      setIncidents((prev) => [newIncident, ...prev]);
      setSelectedCategory('all');
      setSelectedZone('all');
      setActiveDrawerId(newIncident.id);

      pushToast({
        tone: 'success',
        title: `Live in ${zone.name}!`,
        message: `Thanks for flagging "${title}". Neighbors can now confirm it.`,
      });
    },
    [pushToast]
  );

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setNowMs(Date.now());
      pushToast({
        tone: 'info',
        title: 'All zones refreshed',
        message: 'Showing the latest neighborhood reports and official ETAs.',
      });
    }, 520);
  }, [pushToast]);

  const handleShare = useCallback(
    (incident) => {
      const text = `${CATEGORY_META[incident.category]?.emoji || '📍'} ${incident.title} (Zone ${incident.zoneId}) — ${incident.statusPhrase}. ${incident.corroborations} neighbors reported this.`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      pushToast({
        tone: 'success',
        title: 'Update copied!',
        message: 'Ready to paste into your neighborhood chat.',
      });
    },
    [pushToast]
  );

  const handleToggleSubscribe = useCallback(
    (zoneId) => {
      setSubscribedZones((prev) => {
        const next = !prev[zoneId];
        pushToast({
          tone: next ? 'success' : 'info',
          title: next ? `Alerts turned on for Zone ${zoneId}` : `Alerts paused for Zone ${zoneId}`,
          message: next ? 'We’ll ping you when status changes.' : 'You can turn alerts back on anytime.',
        });
        return { ...prev, [zoneId]: next };
      });
    },
    [pushToast]
  );

  const myZoneHealthy = (zoneActiveCounts[myZoneId] || 0) === 0;
  const isFilteringMyZone = selectedZone === myZoneId;
  const categoryLabelMap = {
    all: 'All',
    power: 'Power',
    water: 'Water',
    transit: 'Transit',
    resolved: 'Fixed',
  };

  return (
    <div className="min-h-screen pb-28 md:pb-12">
      {/* Top Frosted Header */}
      <header className="sticky top-0 z-40 border-b border-slate-900/8 bg-white/75 backdrop-blur-xl dark:border-white/8 dark:bg-[#0B0F19]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-cyan-500 to-emerald-400 text-slate-950 shadow-[0_6px_18px_-6px_rgba(6,182,212,0.75)]">
              <Activity className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                  GridPulse
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
                Neighborhood Power, Water &amp; Transit
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Refresh live data"
              title="Refresh feed"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-600 transition hover:border-slate-900/20 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-600 transition hover:border-slate-900/20 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white cursor-pointer"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-slate-800 active:scale-95 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 md:inline-flex cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Report Issue
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-6">
        {/* 1. Hero Pulse Summary (Top Bento Row) */}
        <HeroPulse
          myZoneId={myZoneId}
          onChangeMyZone={(z) => setMyZoneId(z)}
          incidents={incidents}
          nowMs={nowMs}
          onOpenIncident={(id) => setActiveDrawerId(id)}
          onFocusZone={(z) => {
            setSelectedCategory('all');
            setSelectedZone(z);
          }}
        />

        {/* 2. Filterable Story-Style Pills + Zone Bar */}
        <FilterPills
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedZone={selectedZone}
          onSelectZone={setSelectedZone}
          counts={counts}
          zoneActiveCounts={zoneActiveCounts}
        />

        {/* 3. Main Bento Workspace: Interactive Zone Map + Incident Feed */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          {/* Interactive Map (Left on desktop, toggleable on mobile) */}
          <div className={`lg:col-span-6 lg:sticky lg:top-20 ${mobileView === 'map' ? 'block' : 'hidden lg:block'}`}>
            <ZoneMap
              incidents={incidents}
              selectedZone={selectedZone}
              hoveredZone={hoveredZone}
              hoveredIncidentId={hoveredIncidentId}
              onSelectZone={setSelectedZone}
              onHoverZone={setHoveredZone}
              onHoverIncident={setHoveredIncidentId}
              onOpenIncident={(id) => setActiveDrawerId(id)}
            />
          </div>

          {/* Live Outage Feed (Right on desktop) */}
          <div className={`lg:col-span-6 space-y-3 ${mobileView === 'feed' ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
                  {selectedCategory === 'resolved'
                    ? 'Recently Fixed'
                    : selectedZone === 'all'
                    ? 'Live Reports'
                    : `Zone ${selectedZone} Reports`}
                </h2>
                <span className="tabular-nums rounded-full bg-slate-900/8 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {filteredIncidents.length}
                </span>
              </div>

              {(selectedZone !== 'all' || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZone('all');
                    setSelectedCategory('all');
                  }}
                  className="text-[12px] font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>

            {isRefreshing ? (
              <div className="space-y-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredIncidents.length > 0 ? (
                  <div className="space-y-3">
                    {filteredIncidents.map((inc) => (
                      <IncidentCard
                        key={inc.id}
                        incident={inc}
                        nowMs={nowMs}
                        isHighlighted={
                          hoveredIncidentId === inc.id || hoveredZone === inc.zoneId
                        }
                        justUpgraded={Boolean(upgradedIds[inc.id])}
                        onHover={(incId, zId) => {
                          setHoveredIncidentId(incId);
                          setHoveredZone(zId);
                        }}
                        onSelect={(id) => setActiveDrawerId(id)}
                        onCorroborate={handleCorroborate}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    zoneId={selectedZone !== 'all' ? selectedZone : null}
                    categoryLabel={categoryLabelMap[selectedCategory]}
                    onReset={() => {
                      setSelectedZone('all');
                      setSelectedCategory('all');
                    }}
                    onReport={() => setReportOpen(true)}
                  />
                )}
              </AnimatePresence>
            )}

            {/* Quick tip highlighting interactive Tier 1 -> Tier 2 upgrade */}
            {!isRefreshing &&
              filteredIncidents.some((i) => i.tier === 1 && i.status === 'active') && (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-900/12 px-3.5 py-2.5 text-[12px] text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-500" />
                  <span>
                    Tip: Tap <strong className="text-slate-700 dark:text-slate-200">&ldquo;I&apos;m affected too (+1)&rdquo;</strong> on a Rumor card with 4 reports to watch it upgrade to <strong className="text-cyan-600 dark:text-cyan-300">Verified</strong> live.
                  </span>
                </div>
              )}
          </div>
        </section>
      </main>

      {/* Sticky Mobile Frosted-Glass Bottom Action Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-slate-900/10 bg-white/82 px-3 pt-2.5 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0B0F19]/86 md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-2">
          {/* Quick My Zone Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileView('feed');
              setSelectedCategory('all');
              setSelectedZone(isFilteringMyZone ? 'all' : myZoneId);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-[12.5px] font-semibold transition cursor-pointer ${
              isFilteringMyZone
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                : 'border-slate-900/10 bg-slate-100/80 text-slate-700 dark:border-white/10 dark:bg-white/6 dark:text-slate-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                myZoneHealthy ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <MapPin className="h-3.5 w-3.5" />
            <span>{isFilteringMyZone ? 'All Zones' : `Zone ${myZoneId}`}</span>
          </button>

          {/* Prominent Report Issue Button */}
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex flex-[1.25] items-center justify-center gap-1.5 rounded-2xl bg-indigo-500 px-4 py-2.5 text-[13px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(99,102,241,0.85)] active:scale-95 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.8} />
            <span>Report Issue</span>
          </button>

          {/* Map / List Switch */}
          <button
            type="button"
            aria-label={mobileView === 'feed' ? 'Show map' : 'Show list'}
            onClick={() => setMobileView((v) => (v === 'feed' ? 'map' : 'feed'))}
            className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-900/10 bg-slate-100/80 text-slate-700 dark:border-white/10 dark:bg-white/6 dark:text-slate-200 cursor-pointer"
          >
            {mobileView === 'feed' ? <MapIcon className="h-4 w-4" /> : <List className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Slide-over Incident Detail Drawer */}
      <IncidentDrawer
        incident={activeDrawerIncident}
        nowMs={nowMs}
        onClose={() => setActiveDrawerId(null)}
        onCorroborate={handleCorroborate}
        onShare={handleShare}
        isSubscribed={activeDrawerIncident ? Boolean(subscribedZones[activeDrawerIncident.zoneId]) : false}
        onToggleSubscribe={handleToggleSubscribe}
      />

      {/* Report New Issue Modal */}
      <ReportModal
        isOpen={reportOpen}
        defaultZoneId={myZoneId}
        onClose={() => setReportOpen(false)}
        onSubmit={handleCreateReport}
      />

      {/* Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
