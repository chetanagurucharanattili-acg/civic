import React from 'react';
import { motion } from 'framer-motion';
import { Radio, Users, ShieldCheck } from 'lucide-react';
import { TIER_META } from '../data/incidents';

const TIER_ICONS = {
  1: Radio,
  2: Users,
  3: ShieldCheck,
};

export default function ConfidenceMeter({ tier = 1, compact = false, justUpgraded = false }) {
  const meta = TIER_META[tier] || TIER_META[1];
  const Icon = TIER_ICONS[tier] || Radio;
  const barHeights = ['h-2', 'h-3', 'h-4'];

  return (
    <motion.div
      key={`tier-${tier}`}
      initial={justUpgraded ? { scale: 0.86, opacity: 0.6 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      title={meta.shortDesc}
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight ${meta.dotBg}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
      <span className="inline-flex items-end gap-[3px]" aria-hidden="true">
        {[1, 2, 3].map((level, idx) => {
          const filled = level <= meta.bars;
          return (
            <motion.span
              key={level}
              initial={justUpgraded && filled ? { scaleY: 0.2 } : false}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.24, delay: idx * 0.06 }}
              className={`w-[4px] rounded-full origin-bottom transition-colors duration-200 ${barHeights[idx]} ${
                filled ? meta.barColor : 'bg-slate-400/30 dark:bg-slate-500/30'
              }`}
            />
          );
        })}
      </span>
      {!compact && <span>{meta.label}</span>}
    </motion.div>
  );
}
