import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Menu, SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { BrandMark } from '@/components/instrument/BrandMark';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { SidebarNavContent } from './Sidebar';

export function TopHeader() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 sticky top-0 z-20 bg-[var(--ui-canvas)]/75 backdrop-blur-md border-b border-[var(--ui-hairline)]">
      {/* Left: Mobile Drawer Trigger + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open workstation navigation"
          className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text)] hover:border-[var(--ui-hairline-strong)] transition-colors"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <Link to="/" className="lg:hidden min-w-0">
          <BrandMark subtitle="" compact />
        </Link>

        <nav className="hidden lg:flex items-center min-w-0" aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs">
            <li>
              <Link
                to="/dashboard"
                className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)] hover:text-[var(--ui-text)] transition-colors"
              >
                Console
              </Link>
            </li>
            {pathnames.map((value, index) => {
              const isLast = index === pathnames.length - 1;
              const to = `/${pathnames.slice(0, index + 1).join('/')}`;
              const formatted = value
                .split('-')
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

              return (
                <li key={to} className="flex items-center gap-1.5 min-w-0">
                  <ChevronRight
                    className="h-3.5 w-3.5 text-[var(--ui-text-muted)] shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <Link
                    to={to}
                    className={`truncate transition-colors font-mono text-[11px] ${
                      isLast
                        ? 'text-[var(--ui-text)] font-medium'
                        : 'text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]'
                    }`}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {formatted}
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Right: Session Telemetry Indicator, Theme Switcher & Preferences */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Badge variant="ok" pulseDot className="hidden sm:inline-flex font-mono text-[10px]">
          LOCAL SESSION · READY
        </Badge>

        <ThemeToggle />

        <Link
          to="/settings"
          aria-label="Session preferences and storage"
          title="Settings"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] hover:border-[var(--ui-hairline-strong)] transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="p-0">
          <SheetTitle className="sr-only">Workstation Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Navigate between clinical dashboard, patient cohort, retinal analysis, reports, and settings.
          </SheetDescription>
          <SidebarNavContent
            layoutPrefix="mobile-sidebar"
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </header>
  );
}
