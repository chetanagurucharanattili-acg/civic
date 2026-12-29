import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Zap,
  Droplets,
  TrainFront,
  CheckCircle2,
  Check,
  Clock,
  Users,
  ThumbsUp,
  Share2,
  Bell,
  BellRing,
  MapPin,
} from 'lucide-react';
import {
  CATEGORY_META,
  ZONES,
  VERIFY_THRESHOLD,
  formatCountdown,
  formatRelativeTime,
} from '../data/incidents';
import ConfidenceMeter from './ConfidenceMeter';

const CAT_ICONS = {
  power: Zap,
  water: Droplets,
  transit: TrainFront,
};

export default function IncidentDrawer({
  incident,
  nowMs,
  onClose,
  onCorroborate,
  onShare,
  isSubscribed,
  onToggleSubscribe,
}) {
  const [drawerBurst, setDrawerBurst] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (incident) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [incident, onClose]);

  const isResolved = incident?.status === 'resolved';
  const meta = incident ? (isResolved ? CATEGORY_META.resolved : CATEGORY_META[incident.category]) : null;
  const Icon = incident ? (isResolved ? CheckCircle2 : CAT_ICONS[incident.category] || Zap) : Zap;
  const zone = incident ? ZONES.find((z) => z.id === incident.zoneId) : null;

  // Progress of ETR countdown bar
  let progressPct = 100;
  if (incident && !isResolved) {
    const totalMs = Math.max(1, incident.etrTarget - incident.reportedAt);
    const elapsedMs = Math.max(0, nowMs - incident.reportedAt);
    progressPct = Math.min(96, Math.max(8, Math.round((elapsedMs / totalMs) * 100)));
  }

  return (
    <AnimatePresence>
      {incident && (
        <div className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch" role="dialog" aria-modal="true" aria-label={incident.title}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
          />

          {/* Drawer Panel (Bottom sheet on mobile, right panel on desktop) */}
          <motion.aside
            initial={{ x: '100%', y: 0, opacity: 0.85 }}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={{ x: '100%', y: 0, opacity: 0.85 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-white/95 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1322]/96 md:max-h-screen md:max-w-[460px] md:rounded-l-3xl md:rounded-tr-none md:border-l md:border-t-0"
          >
            {/* Subtle mobile drag handle */}
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-white/15 md:hidden" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-900/8 px-5 pb-4 pt-4 dark:border-white/8">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${meta.border} ${meta.softBg} ${meta.text}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <ConfidenceMeter tier={incident.tier} />
                    <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                      Updated {formatRelativeTime(incident.updatedAt, nowMs)}
                    </span>
                  </div>
                  <h2 className="font-display mt-2 text-[19px] font-bold leading-snug tracking-tight text-slate-900 dark:text-white">
                    {incident.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close details"
                onClick={onClose}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-900/10 bg-slate-100/80 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:bg-white/12 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {/* Location + Impact Meta */}
              <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium dark:bg-white/6">
                  <MapPin className="h-3.5 w-3.5 text-cyan-500" />
                  {zone?.name} • {zone?.neighborhood}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium dark:bg-white/6">
                  <Users className="h-3.5 w-3.5 text-indigo-500" />
                  {incident.affectedHomes}
                </span>
              </div>

              {/* Plain-English Summary */}
              <p className="text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
                {incident.summary}
              </p>

              {/* Live Ticking ETR Countdown Card */}
              <div
                className={`rounded-2xl border p-4 ${
                  isResolved
                    ? 'border-emerald-500/25 bg-emerald-500/8'
                    : `${meta.border} ${meta.softBg}`
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                    <Clock className={`h-3.5 w-3.5 ${meta.text}`} />
                    {isResolved ? 'Resolution Complete' : 'Estimated Fix Countdown'}
                  </span>
                  <span className={`text-[11.5px] font-semibold ${meta.text}`}>
                    {incident.authority ? `${incident.authority} live` : 'Community estimate'}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between">
                  <span className="font-display tabular-nums text-[32px] font-bold leading-none tracking-tight text-slate-900 dark:text-white">
                    {isResolved ? 'Fixed ✓' : formatCountdown(incident.etrTarget, nowMs)}
                  </span>
                  <span className="text-[12px] font-medium text-slate-600 dark:text-slate-300">
                    {incident.statusPhrase}
                  </span>
                </div>

                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={`h-full rounded-full ${meta.bar}`}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Reported {formatRelativeTime(incident.reportedAt, nowMs)}</span>
                  <span className="tabular-nums">{progressPct}% elapsed</span>
                </div>
              </div>

              {/* Animated Vertical Resolution Timeline Stepper */}
              <div>
                <h3 className="font-display text-[13.5px] font-bold tracking-tight text-slate-900 dark:text-white">
                  Live Progress Trail
                </h3>

                <ol className="mt-3.5 space-y-0">
                  {incident.timeline.map((step, idx) => {
                    const isDone = step.state === 'done';
                    const isCurrent = step.state === 'current';
                    const isLast = idx === incident.timeline.length - 1;

                    return (
                      <motion.li
                        key={step.id}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.22 }}
                        className="relative flex gap-3.5 pb-5 last:pb-0"
                      >
                        {/* Vertical Connector Line */}
                        {!isLast && (
                          <span
                            className={`absolute left-[11px] top-6 bottom-0 w-[2px] ${
                              isDone
                                ? 'bg-emerald-500/45'
                                : 'bg-slate-300/60 dark:bg-white/10'
                            }`}
                          />
                        )}

                        {/* Stepper Node */}
                        <div className="relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                          {isDone ? (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.4)]">
                              <Check className="h-3.5 w-3.5" strokeWidth={3} />
                            </span>
                          ) : isCurrent ? (
                            <span className="relative flex h-6 w-6 items-center justify-center">
                              <span className={`animate-radar-dot absolute inset-0 rounded-full ${meta.dot} opacity-50`} />
                              <span className={`relative h-3 w-3 rounded-full ${meta.dot} ring-4 ring-white dark:ring-[#0d1322]`} />
                            </span>
                          ) : (
                            <span className="h-3 w-3 rounded-full border-2 border-slate-300 bg-white dark:border-slate-600 dark:bg-[#0d1322]" />
                          )}
                        </div>

                        {/* Step Text */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-[13.5px] font-semibold ${
                                isCurrent
                                  ? 'text-slate-900 dark:text-white'
                                  : isDone
                                  ? 'text-slate-800 dark:text-slate-200'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {step.stage}
                            </p>
                            <span
                              className={`shrink-0 text-[11px] font-medium ${
                                isCurrent ? meta.text : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {step.timeLabel}
                            </span>
                          </div>
                          <p
                            className={`mt-0.5 text-[12.5px] leading-snug ${
                              isDone || isCurrent
                                ? 'text-slate-500 dark:text-slate-400'
                                : 'text-slate-400/75 dark:text-slate-600'
                            }`}
                          >
                            {step.detail}
                          </p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>
              </div>

              {/* Community Progress hint for Tier 1 */}
              {!isResolved && incident.tier === 1 && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-3.5 py-2.5 text-[12.5px] text-amber-800 dark:text-amber-200">
                  Only{' '}
                  <strong className="tabular-nums">
                    {Math.max(0, VERIFY_THRESHOLD - incident.corroborations)}
                  </strong>{' '}
                  more neighbor tap{VERIFY_THRESHOLD - incident.corroborations === 1 ? '' : 's'} needed to upgrade this to{' '}
                  <strong>Community Verified</strong>.
                </div>
              )}
            </div>

            {/* Sticky Drawer Actions */}
            <div className="safe-pb border-t border-slate-900/8 bg-white/80 px-5 pt-3.5 backdrop-blur-xl dark:border-white/8 dark:bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                {!isResolved && (
                  <div className="relative flex-1">
                    <AnimatePresence>
                      {drawerBurst > 0 && (
                        <motion.span
                          key={drawerBurst}
                          initial={{ opacity: 1, y: 0, scale: 0.7 }}
                          animate={{ opacity: 0, y: -28, scale: 1.2 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.55 }}
                          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-[13px] font-extrabold text-cyan-400"
                        >
                          +1
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        if (!incident.userConfirmed) setDrawerBurst((b) => b + 1);
                        onCorroborate(incident.id);
                      }}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition cursor-pointer ${
                        incident.userConfirmed
                          ? 'border border-cyan-500/40 bg-cyan-500/18 text-cyan-700 dark:text-cyan-200'
                          : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_8px_22px_-8px_rgba(6,182,212,0.7)]'
                      }`}
                    >
                      {incident.userConfirmed ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth={2.6} />
                          <span>Counted ({incident.corroborations})</span>
                        </>
                      ) : (
                        <>
                          <ThumbsUp className="h-4 w-4" />
                          <span>I&apos;m affected too (+1)</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onToggleSubscribe(incident.zoneId)}
                  title={`Alert me about ${zone?.name}`}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold transition cursor-pointer ${
                    isSubscribed
                      ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                      : 'border-slate-900/12 bg-white text-slate-700 hover:bg-slate-100 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/12'
                  } ${isResolved ? 'flex-1' : ''}`}
                >
                  {isSubscribed ? (
                    <>
                      <BellRing className="h-4 w-4" />
                      <span>Alerts On</span>
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" />
                      <span>Alert me</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onShare(incident)}
                  aria-label="Copy plain-English update"
                  title="Copy update"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-900/12 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/12 cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
