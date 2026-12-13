import { cn } from '@/lib/utils';

export function BrandSeal({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cr-brand-emerald" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#0C1411" stroke="#2B493C" strokeWidth="2.5" />
      <path d="M18 2H46" stroke="url(#cr-brand-emerald)" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M10 32C15.5 21 23 16 32 16C41 16 48.5 21 54 32C48.5 43 41 48 32 48C23 48 15.5 43 10 32Z"
        stroke="#ECF5F0"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="10.5" stroke="url(#cr-brand-emerald)" strokeWidth="2.8" />
      <path
        d="M16 32H23L27 23.5L32.5 40.5L36.5 28L40 32H48"
        stroke="#34D399"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandMark({
  subtitle = 'Ophthalmic Telemetry',
  compact = false,
}: {
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <BrandSeal className={compact ? 'w-7 h-7' : 'w-8 h-8'} />
      <div className="min-w-0">
        <span className="font-serif text-base font-semibold tracking-tight text-[var(--ui-text)] block leading-none truncate">
          CardioRetina
        </span>
        {subtitle && (
          <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--ui-text-muted)] block mt-1 leading-none truncate">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
