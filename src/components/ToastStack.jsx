import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Info, X } from 'lucide-react';

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-20 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-5 sm:translate-x-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const isUpgrade = toast.tone === 'upgrade';
          const isSuccess = toast.tone === 'success';
          const Icon = isUpgrade ? Sparkles : isSuccess ? CheckCircle2 : Info;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
                isUpgrade
                  ? 'border-cyan-400/50 bg-slate-900/95 text-white shadow-[0_12px_32px_-10px_rgba(6,182,212,0.5)]'
                  : isSuccess
                  ? 'border-emerald-400/40 bg-slate-900/92 text-white shadow-[0_12px_28px_-10px_rgba(16,185,129,0.4)]'
                  : 'border-white/15 bg-slate-900/92 text-white'
              }`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  isUpgrade
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : isSuccess
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-indigo-500/20 text-indigo-300'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-white">
                  {toast.title}
                </p>
                {toast.message && (
                  <p className="mt-0.5 text-[12px] leading-snug text-slate-300">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(toast.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
