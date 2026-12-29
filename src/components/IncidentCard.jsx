import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Droplets,
  TrainFront,
  CheckCircle2,
  Clock,
  Users,
  ThumbsUp,
  Check,
  ChevronRight,
} from 'lucide-react';
import {
  CATEGORY_META,
  VERIFY_THRESHOLD,
  formatShortEta,
  formatRelativeTime,
} from '../data/incidents';
import ConfidenceMeter from './ConfidenceMeter';

const CAT_ICONS = {
  power: Zap,
  water: Droplets,
  transit: TrainFront,
};

export default function IncidentCard({
  incident,
  nowMs,
  isHighlighted,
  justUpgraded,
  onHover,
  onSelect,
  onCorroborate,
}) {
  const [burstKey, setBurstKey] = useState(0);
  const isResolved = incident.status === 'resolved';
  const meta = isResolved ? CATEGORY_META.resolved : CATEGORY_META[incident.category];
  const Icon = isResolved ? CheckCircle2 : CAT_ICONS[incident.category] || Zap;
  const reportsNeeded = Math.max(0, VERIFY_THRESHOLD - incident.corroborations);

  const handleMeToo = (e) => {
    e.stopPropagation();
    if (!incident.userConfirmed) {
      setBurstKey((k) => k + 1);
    }
    onCorroborate(incident.id);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      onMouseEnter={() => onHover(incident.id, incident.zoneId)}
      onMouseLeave={() => onHover(null, null)}
      onClick={() => onSelect(incident.id)}
      className={`bento-card group relative cursor-pointer overflow-hidden rounded-2xl p-4 sm:p-4.5 transition-all duration-200 ${
        isHighlighted
          ? `${meta.activeBorder} ${meta.glow} -translate-y-[1px]`
          : 'hover:border-slate-900/18 dark:hover:border-white/20'
      } ${justUpgraded ? 'animate-upgrade-glow border-cyan-400/70' : ''}`}
    >
      {/* Crisp semantic left accent bar */}
      <span
        className={`absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full transition-opacity ${meta.dot} ${
          isHighlighted ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
        }`}
      />

      {/* Top row: Icon + Zone + Confidence Meter */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.border} ${meta.softBg} ${meta.text}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[12px] font-semibold ${meta.text}`}>
                {isResolved ? 'Fixed' : meta.label}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                Zone {incident.zoneId}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                {formatRelativeTime(incident.updatedAt, nowMs)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] text-slate-500 dark:text-slate-400">
              {incident.location}
            </p>
          </div>
        </div>

        <ConfidenceMeter tier={incident.tier} justUpgraded={justUpgraded} />
      </div>

      {/* Headline & Plain-English Status */}
      <div className="mt-3.5 pl-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[15.5px] font-bold leading-snug tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
            {incident.title}
          </h3>
          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-white" />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <Clock className={`h-3.5 w-3.5 ${isResolved ? 'text-emerald-500' : meta.text}`} />
            {isResolved
              ? incident.statusPhrase
              : `${incident.statusPhrase} • ${formatShortEta(incident.etrTarget, nowMs)}`}
          </span>
        </div>
      </div>

      {/* Bottom Interactive Row */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-900/6 pt-3 dark:border-white/7">
        <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span className="tabular-nums">
            <strong className="font-semibold text-slate-800 dark:text-slate-200">
              {incident.corroborations}
            </strong>{' '}
            {incident.corroborations === 1 ? 'neighbor also reported this' : 'neighbors also reported this'}
          </span>
          {!isResolved && incident.tier === 1 && reportsNeeded > 0 && (
            <span className="hidden rounded-full bg-amber-500/12 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-300 sm:inline-block">
              {reportsNeeded} more to verify
            </span>
          )}
        </div>

        {!isResolved ? (
          <div className="relative">
            <AnimatePresence>
              {burstKey > 0 && (
                <motion.span
                  key={burstKey}
                  initial={{ opacity: 1, y: 0, scale: 0.7 }}
                  animate={{ opacity: 0, y: -26, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="pointer-events-none absolute -top-1 right-6 z-20 text-[12px] font-extrabold text-cyan-500 dark:text-cyan-300"
                >
                  +1
                </motion.span>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleMeToo}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                incident.userConfirmed
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400/40 dark:bg-cyan-500/20 dark:text-cyan-200'
                  : 'border-slate-900/12 bg-white/80 text-slate-700 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-700 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:hover:border-cyan-400/45 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-200'
              }`}
            >
              {incident.userConfirmed ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                  <span>You&apos;re counted</span>
                </>
              ) : (
                <>
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>I&apos;m affected too (+1)</span>
                </>
              )}
            </motion.button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            All back to normal
          </span>
        )}
      </div>
    </motion.article>
  );
}
