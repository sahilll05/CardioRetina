import { Link, Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { HeroSpotlight } from '@/components/instrument/Atmosphere';

export function MainLayout() {
  return (
    <div className="relative z-10 flex min-h-screen w-full bg-transparent">
      <HeroSpotlight />
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <TopHeader />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl w-full">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-[var(--ui-hairline)] bg-[var(--ui-surface)]/40 px-4 py-4 sm:px-6 lg:px-8 text-xs text-[var(--ui-text-muted)]">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <span className="font-mono text-[11px]">
              CardioRetina AI &middot; Clinical decision-support aid &mdash; not an autonomous diagnosis.
            </span>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <Link to="/" className="hover:text-[var(--ui-text)] transition-colors">
                Overview
              </Link>
              <Link to="/analysis/new" className="hover:text-[var(--ui-text)] transition-colors">
                New Scan
              </Link>
              <Link to="/reports" className="hover:text-[var(--ui-text)] transition-colors">
                Reports
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
