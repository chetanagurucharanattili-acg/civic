import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Droplets, TrainFront, CheckCircle2, LayoutGrid } from 'lucide-react';
import { ZONES } from '../data/incidents';

const PILLS = [
  { id: 'all', label: 'All', icon: LayoutGrid, activeClass: 'bg-slate-900 text-white dark:bg-white dark:text-slate-950' },
  { id: 'power', label: 'Power', icon: Zap, activeClass: 'bg-amber-500 text-slate-950 shadow-[0_6px_20px_-6px_rgba(245,158,11,0.75)]' },
  { id: 'water', label: 'Water', icon: Droplets, activeClass: 'bg-cyan-500 text-slate-950 shadow-[0_6px_20px_-6px_rgba(6,182,212,0.75)]' },
  { id: 'transit', label: 'Transit', icon: TrainFront, activeClass: 'bg-indigo-500 text-white shadow-[0_6px_20px_-6px_rgba(99,102,241,0.75)]' },
  { id: 'resolved', label: 'Fixed', icon: CheckCircle2, activeClass: 'bg-emerald-500 text-slate-950 shadow-[0_6px_20px_-6px_rgba(16,185,129,0.75)]' },
];

export default function FilterPills({
  selectedCategory,
  onSelectCategory,
  selectedZone,
  onSelectZone,
  counts,
  zoneActiveCounts,
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Story-Style Swipeable Category Chips */}
      <div
        role="tablist"
        aria-label="Filter outages by service"
        className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
      >
        {PILLS.map((pill) => {
          const isActive = selectedCategory === pill.id;
          const Icon = pill.icon;
          const count = counts[pill.id] ?? 0;

          return (
            <button
              key={pill.id}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => onSelectCategory(pill.id)}
              className={`relative inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer select-none ${
                isActive
                  ? 'border-transparent'
                  : 'border-slate-900/10 bg-white/70 text-slate-700 hover:border-slate-900/20 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-slate-800/80'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeStoryPill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className={`absolute inset-0 rounded-full ${pill.activeClass}`}
                />
              )}
              <span
                className={`relative z-10 inline-flex items-center gap-1.5 ${
                  isActive ? '' : ''
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
                <span>{pill.label}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                    isActive
                      ? 'bg-black/15 text-current'
                      : 'bg-slate-900/8 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Zone Quick Chips */}
      <div
        aria-label="Filter by zone"
        className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:px-0"
      >
        <button
          type="button"
          onClick={() => onSelectZone('all')}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
            selectedZone === 'all'
              ? 'bg-slate-900/10 text-slate-900 ring-1 ring-slate-900/15 dark:bg-white/12 dark:text-white dark:ring-white/20'
              : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/6 dark:hover:text-slate-200'
          }`}
        >
          All Zones
        </button>
        {ZONES.map((zone) => {
          const isSelected = selectedZone === zone.id;
          const activeCount = zoneActiveCounts[zone.id] || 0;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(isSelected ? 'all' : zone.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                isSelected
                  ? 'bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/35 dark:bg-indigo-500/20 dark:text-indigo-200 dark:ring-indigo-400/40'
                  : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/6 dark:hover:text-slate-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  activeCount === 0 ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <span>Zone {zone.id}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
