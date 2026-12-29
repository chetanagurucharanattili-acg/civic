import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="bento-card rounded-2xl p-4.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
          <div className="space-y-1.5">
            <div className="skeleton-shimmer h-3 w-20 rounded-full" />
            <div className="skeleton-shimmer h-2.5 w-14 rounded-full" />
          </div>
        </div>
        <div className="skeleton-shimmer h-6 w-20 rounded-full" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton-shimmer h-4 w-4/5 rounded-full" />
        <div className="skeleton-shimmer h-3 w-3/5 rounded-full" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-200/60 pt-3 dark:border-white/6">
        <div className="skeleton-shimmer h-3.5 w-32 rounded-full" />
        <div className="skeleton-shimmer h-8 w-28 rounded-xl" />
      </div>
    </div>
  );
}
