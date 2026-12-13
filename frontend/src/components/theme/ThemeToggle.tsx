import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Clinical Light theme' : 'Switch to Dark Monitor theme'}
      title={isDark ? 'Clinical Light' : 'Dark Monitor'}
      className={cn(
        'inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[36px] px-2.5 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] hover:border-[var(--ui-hairline-strong)] transition-colors duration-200 ease-instrument text-xs',
        className
      )}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-[var(--ui-saffron)]" strokeWidth={1.5} />
          <span className="hidden md:inline font-mono text-[11px]">Clinical Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
          <span className="hidden md:inline font-mono text-[11px]">Dark Monitor</span>
        </>
      )}
    </button>
  );
}
