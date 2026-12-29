import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Zap, Droplets, TrainFront, Send } from 'lucide-react';
import { ZONES } from '../data/incidents';

const CATEGORIES = [
  { id: 'power', label: 'Power', icon: Zap, active: 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { id: 'water', label: 'Water', icon: Droplets, active: 'border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  { id: 'transit', label: 'Transit', icon: TrainFront, active: 'border-indigo-500/60 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
];

export default function ReportModal({ isOpen, defaultZoneId, onClose, onSubmit }) {
  const [category, setCategory] = useState('power');
  const [zoneId, setZoneId] = useState(defaultZoneId || 'B');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');

  useEffect(() => {
    if (isOpen) {
      setZoneId(defaultZoneId || 'B');
    }
  }, [isOpen, defaultZoneId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onSubmit({
      category,
      zoneId,
      title: cleanTitle,
      location: location.trim() || `${ZONES.find((z) => z.id === zoneId)?.neighborhood || 'Neighborhood'} area`,
      summary:
        summary.trim() ||
        'Just spotted by a neighbor. Tap "I’m affected too (+1)" if you are seeing this nearby so it moves up to Community Verified.',
    });
    setTitle('');
    setLocation('');
    setSummary('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Report an outage or disruption"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-t-3xl border border-slate-900/10 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl dark:border-white/12 dark:bg-[#0f1626]/98 sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-tight text-slate-900 dark:text-white">
                  Report an issue
                </h2>
                <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
                  Takes 10 seconds. Neighbors nearby can confirm it with one tap.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close report form"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-900/10 bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:bg-white/12 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Category */}
            <div className="mt-5">
              <label className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                What&apos;s affected?
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-[13px] font-semibold transition cursor-pointer ${
                        active
                          ? cat.active
                          : 'border-slate-900/10 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/4 dark:text-slate-300 dark:hover:bg-white/8'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zone + Street */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="report-zone" className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Zone
                </label>
                <select
                  id="report-zone"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-white px-3 py-2.5 text-[13.5px] font-medium text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-white/12 dark:bg-slate-900/80 dark:text-white"
                >
                  {ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {z.neighborhood}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="report-loc" className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Nearest street / stop
                </label>
                <input
                  id="report-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Cedar & 2nd"
                  className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-white px-3 py-2.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-white/12 dark:bg-slate-900/80 dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Short headline */}
            <div className="mt-4">
              <label htmlFor="report-title" className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                What happened? (short &amp; clear)
              </label>
              <input
                id="report-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sudden power drop on 2nd Ave"
                className="mt-1.5 w-full rounded-xl border border-slate-900/12 bg-white px-3 py-2.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-white/12 dark:bg-slate-900/80 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            {/* Optional note */}
            <div className="mt-4">
              <label htmlFor="report-summary" className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                Quick detail <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="report-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Anything helpful for neighbors nearby..."
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-900/12 bg-white px-3 py-2.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/40 dark:border-white/12 dark:bg-slate-900/80 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <div className="safe-pb mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-900/12 px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/12 dark:text-slate-300 dark:hover:bg-white/8 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-indigo-400 active:scale-95 shadow-[0_8px_22px_-8px_rgba(99,102,241,0.75)] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Post live report
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
