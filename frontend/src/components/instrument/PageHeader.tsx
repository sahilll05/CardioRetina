import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  kicker: string;
  title: string;
  italicWord?: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Shared secondary-route header rendered inside <div> (never nested <header> landmarks)
 * to preserve exactly one <header> banner landmark per page.
 */
export function PageHeader({
  kicker,
  title,
  italicWord,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--ui-hairline)]',
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
          {kicker}
        </div>
        <h1 className="font-serif text-[length:var(--text-2xl)] font-medium tracking-tight text-[var(--ui-text)]">
          {title}
          {italicWord && (
            <>
              {' '}
              <span className="italic text-[var(--ui-accent-text)]">{italicWord}</span>
            </>
          )}
        </h1>
        {description && (
          <p className="text-sm text-[var(--ui-text-secondary)] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
