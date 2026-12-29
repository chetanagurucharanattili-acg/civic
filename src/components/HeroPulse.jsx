import React from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  AlertTriangle,
  Clock,
  Activity,
  Users,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import {
  ZONES,
  CATEGORY_META,
  SPARKLINE_RESOLVED,
  formatCountdown,
  formatShortEta,
} from '../data/incidents';

function MiniSparkline({ data, color = '#10B981' }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(max - min, 1);
  const w = 104;
  const h = 32;
  const pts = data.map((val, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - 4 - ((val - min) / range) * (h - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-8 w-[104px] overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparkFill)" />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={pts[pts.length - 1].split(',')[0]}
        cy={pts[pts.length - 1].split(',')[1]}
        r="3"
        fill={color}
      />
    </svg>
  );
}

export default function HeroPulse({
  myZoneId,
  onChangeMyZone,
  incidents,
  nowMs,
  onOpenIncident,
  onFocusZone,
}) {
  const activeIncidents = incidents.filter((i) => i.status === 'active');
  const resolvedIncidents = incidents.filter((i) => i.status === 'resolved');
  const myZone = ZONES.find((z) => z.id === myZoneId) || ZONES[0];
  const myZoneActive = activeIncidents.filter((i) => i.zoneId === myZoneId);

  const totalToday = activeIncidents.length + resolvedIncidents.length;
  const resolvedPct = totalToday > 0 ? Math.round((resolvedIncidents.length / totalToday) * 100) : 100;

  const officialUpdates = activeIncidents
    .filter((i) => i.tier === 3)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const fastestOfficial = officialUpdates[0] || null;
  const fastestMeta = fastestOfficial ? CATEGORY_META[fastestOfficial.category] : null;

  const totalCorroborations = activeIncidents.reduce((sum, i) => sum + i.corroborations, 0);

  const zoneHealthy = myZoneActive.length === 0;
  const primaryZoneIssue = myZoneActive[0] || null;
  const primaryMeta = primaryZoneIssue ? CATEGORY_META[primaryZoneIssue.category] : null;

  const headlineZoneText = zoneHealthy
    ? 'All Clear'
    : `${myZoneActive.length} Active ${CATEGORY_META[primaryZoneIssue.category]?.label || 'Issue'}${
        myZoneActive.length > 1 ? 's' : ''
      }`;

  return (
    <section aria-label="Neighborhood status summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Your Neighborhood Health */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className={`bento-card bento-card-hover relative overflow-hidden rounded-2xl p-4.5 ${
          zoneHealthy
            ? 'border-emerald-500/20'
            : primaryMeta
            ? primaryMeta.border
            : ''
        }`}
      >
        <div
          className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl opacity-35 ${
            zoneHealthy ? 'bg-emerald-500' : primaryMeta?.dot || 'bg-amber-500'
          }`}
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Your Neighborhood
          </span>
          <div className="relative">
            <select
              aria-label="Choose your home zone"
              value={myZoneId}
              onChange={(e) => onChangeMyZone(e.target.value)}
              className="appearance-none rounded-full border border-slate-900/10 bg-slate-100/80 py-1 pl-2.5 pr-6 text-[11px] font-semibold text-slate-700 outline-none transition hover:border-slate-900/20 focus:ring-2 focus:ring-indigo-500/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20"
            >
              {ZONES.map((z) => (
                <option key={z.id} value={z.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {z.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onFocusZone(myZoneId)}
          className="relative mt-3 flex w-full items-start justify-between gap-3 text-left group"
        >
          <div>
            <div className="font-display flex items-center gap-2 text-[22px] font-bold tracking-tight text-slate-900 dark:text-white">
              <span>{myZone.name}:</span>
              <span className={zoneHealthy ? 'text-emerald-600 dark:text-emerald-400' : primaryMeta?.text}>
                {headlineZoneText}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
              {zoneHealthy
                ? `Smooth power, water & transit in ${myZone.neighborhood}.`
                : `${primaryZoneIssue.title} • ${formatShortEta(primaryZoneIssue.etrTarget, nowMs)}`}
            </p>
          </div>
          <div
            className={`relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              zoneHealthy
                ? 'border-emerald-500/25 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                : `${primaryMeta?.border} ${primaryMeta?.softBg} ${primaryMeta?.text}`
            }`}
          >
            {zoneHealthy ? (
              <>
                <span className="animate-shield-breathe absolute inset-0 rounded-xl bg-emerald-500/25" />
                <ShieldCheck className="relative h-5 w-5" />
              </>
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>
        </button>
      </motion.div>

      {/* 2. Active vs Resolved Today */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.04 }}
        className="bento-card bento-card-hover relative overflow-hidden rounded-2xl p-4.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Active vs. Fixed Today
          </span>
          <Activity className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
        </div>

        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-display tabular-nums text-[30px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
              {activeIncidents.length}
            </span>
            <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              active
            </span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="font-display tabular-nums text-[22px] font-bold leading-none text-emerald-600 dark:text-emerald-400">
              {resolvedIncidents.length}
            </span>
            <span className="text-[12px] font-medium text-emerald-600/80 dark:text-emerald-400/80">
              fixed
            </span>
          </div>
          <MiniSparkline data={SPARKLINE_RESOLVED} color="#10B981" />
        </div>

        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800/80">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${resolvedPct}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">{resolvedPct}% cleared today</span>
            <span>6 city zones</span>
          </div>
        </div>
      </motion.div>

      {/* 3. Fastest Official Update */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.08 }}
        className="bento-card bento-card-hover relative overflow-hidden rounded-2xl p-4.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Fastest Official Update
          </span>
          {fastestOfficial && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {fastestOfficial.authority}
            </span>
          )}
        </div>

        {fastestOfficial ? (
          <button
            type="button"
            onClick={() => onOpenIncident(fastestOfficial.id)}
            className="mt-2.5 flex w-full flex-col text-left group"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display tabular-nums text-[28px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                {formatCountdown(fastestOfficial.etrTarget, nowMs)}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-500 transition group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-white">
                Track <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 truncate text-[12.5px] font-medium text-slate-700 dark:text-slate-200">
              <span className={`h-2 w-2 shrink-0 rounded-full ${fastestMeta?.dot}`} />
              <span className="truncate">{fastestOfficial.title}</span>
            </p>
            <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Clock className="h-3 w-3" />
              {fastestOfficial.statusPhrase} • Zone {fastestOfficial.zoneId}
            </span>
          </button>
        ) : (
          <div className="mt-3">
            <p className="font-display text-[20px] font-bold text-emerald-600 dark:text-emerald-400">
              No active advisories
            </p>
            <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
              All utility crews are on standby.
            </p>
          </div>
        )}
      </motion.div>

      {/* 4. Neighbor Signal Pulse */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.12 }}
        className="bento-card bento-card-hover relative overflow-hidden rounded-2xl p-4.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            Neighbors Checking In
          </span>
          <Users className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" />
        </div>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-display tabular-nums text-[30px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
            {totalCorroborations}
          </span>
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            live reports
          </span>
        </div>
        <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">
          {activeIncidents.filter((i) => i.tier === 1).length > 0 ? (
            <>
              <span className="font-semibold text-amber-600 dark:text-amber-300">
                {activeIncidents.filter((i) => i.tier === 1).length} early reports
              </span>{' '}
              need a few more taps to verify.
            </>
          ) : (
            'Every active report is confirmed right now.'
          )}
        </p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-radar-dot absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
          </span>
          <span>Live community pulse</span>
        </div>
      </motion.div>
    </section>
  );
}
