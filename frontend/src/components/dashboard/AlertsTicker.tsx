import React from 'react';
import { useWsStore } from '@/store/wsStore';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AlertsTicker: React.FC = () => {
  const { criticalAlerts, dismissAlert } = useWsStore();

  if (criticalAlerts.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence>
        {criticalAlerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex items-center justify-between gap-3 p-3 bg-[var(--ui-signal-fill)]/10 border border-[var(--ui-signal-fill)]/40 rounded-control text-xs text-[var(--ui-text)]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--ui-signal-fill)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--ui-signal-fill)]" />
              </span>
              <AlertTriangle className="h-4 w-4 text-[var(--ui-signal)] shrink-0" strokeWidth={1.5} />
              <span className="truncate">{alert.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissAlert(alert.id, 'Acknowledged by user')}
              className="p-1.5 hover:bg-[var(--ui-signal-fill)]/20 text-[var(--ui-text-muted)] hover:text-[var(--ui-text)] rounded-control transition-colors duration-150 shrink-0"
              aria-label="Dismiss alert"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
