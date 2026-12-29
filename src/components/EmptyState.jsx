import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, Plus } from 'lucide-react';
import { ZONES } from '../data/incidents';

export default function EmptyState({ zoneId, categoryLabel, onReset, onReport }) {
  const zone = ZONES.find((z) => z.id === zoneId);
  const title = zone
    ? `All quiet in ${zone.name}!`
    : categoryLabel && categoryLabel !== 'All'
    ? `No ${categoryLabel.toLowerCase()} issues right now!`
    : 'All quiet across the city!';

  const description = zone
    ? `No power, water, or transit issues reported in ${zone.neighborhood}. You're in the clear.`
    : 'Everything looks smooth right now. We’ll update this board the moment a neighbor spots something.';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="bento-card flex flex-col items-center justify-center rounded-2xl border-emerald-500/20 px-6 py-12 text-center"
    >
      <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
        <span className="animate-shield-breathe absolute inset-0 rounded-2xl bg-emerald-500/25" />
        <span className="animate-radar-dot absolute -inset-2 rounded-3xl border border-emerald-400/35" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-[0_0_28px_-6px_rgba(16,185,129,0.5)]">
          <ShieldCheck className="h-8 w-8" strokeWidth={2} />
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
        <Sparkles className="h-3 w-3" />
        Healthy status
      </span>

      <h3 className="font-display mt-3 text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-slate-900/12 bg-white px-4 py-2 text-[13px] font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-white/12 dark:bg-white/8 dark:text-white dark:hover:bg-white/12 cursor-pointer"
        >
          View all city zones
        </button>
        <button
          type="button"
          onClick={onReport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-[13px] font-semibold text-slate-950 transition hover:bg-emerald-400 active:scale-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Spot something?
        </button>
      </div>
    </motion.div>
  );
}
