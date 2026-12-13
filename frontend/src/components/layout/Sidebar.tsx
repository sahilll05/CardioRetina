import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Activity,
  FileText,
  Settings,
  RotateCcw,
  ChevronDown,
  Server,
  User as UserIcon,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrandMark } from '@/components/instrument/BrandMark';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { useState } from 'react';
import { toast } from 'sonner';

export const WORKSPACE_NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, code: '01' },
  { name: 'Patients', href: '/patients', icon: Users, code: '02' },
  { name: 'New Analysis', href: '/analysis/new', icon: Activity, code: '03' },
  { name: 'Reports', href: '/reports', icon: FileText, code: '04' },
  { name: 'Ingestion Queue', href: '/ingestion/queue', icon: Server, code: '05' },
  { name: 'Settings', href: '/settings', icon: Settings, code: '06' },
];

export function SidebarNavContent({
  onNavigate,
  layoutPrefix = 'sidebar',
}: {
  onNavigate?: () => void;
  layoutPrefix?: string;
}) {
  const location = useLocation();
  const { clinicianProfile, resetSessionData } = useSessionDataStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleResetSession = () => {
    resetSessionData();
    setUserMenuOpen(false);
    onNavigate?.();
    toast.success('Local browser session reset to default sample cases.');
  };

  const initials = clinicianProfile.name
    ? clinicianProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'LC';

  return (
    <div className="flex h-full flex-col">
      {/* Brand Seal Header */}
      <div className="flex h-16 items-center px-4 border-b border-[var(--ui-hairline)] shrink-0">
        <Link
          to="/"
          onClick={onNavigate}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-vermilion)] rounded-control"
        >
          <BrandMark subtitle="Clinical Instrument" />
        </Link>
      </div>

      {/* Navigation Links with Spring Pill */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Workstation navigation">
        <div className="px-2.5 pt-1 pb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--ui-text-muted)]">
          Clinical Console
        </div>
        {WORKSPACE_NAV_ITEMS.map((item) => {
          const isActive =
            location.pathname === item.href ||
            (item.href !== '/dashboard' &&
              location.pathname.startsWith(item.href.split('/').slice(0, 2).join('/')));

          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onNavigate}
              className={cn(
                'relative group flex items-center gap-3 rounded-control px-3 py-2.5 sm:py-2 text-xs font-medium transition-colors duration-150 ease-instrument',
                isActive
                  ? 'text-[var(--ui-text)]'
                  : 'text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] hover:bg-[var(--ui-raised)]/60'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`${layoutPrefix}-active-pill`}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-control bg-[var(--ui-raised)] border border-[var(--ui-hairline-strong)]"
                  aria-hidden="true"
                />
              )}
              <item.icon
                strokeWidth={1.5}
                className={cn(
                  'relative z-10 h-4 w-4 shrink-0 transition-colors',
                  isActive
                    ? 'text-[var(--ui-accent-text)]'
                    : 'text-[var(--ui-text-muted)] group-hover:text-[var(--ui-text)]'
                )}
              />
              <span className="relative z-10 truncate">{item.name}</span>
              <span
                className={cn(
                  'relative z-10 ml-auto font-mono text-[10px] tabular-mono',
                  isActive ? 'text-[var(--ui-accent-text)]' : 'text-[var(--ui-text-muted)]'
                )}
              >
                {item.code}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Session Profile Card */}
      <div className="border-t border-[var(--ui-hairline)] p-3 relative shrink-0">
        <button
          type="button"
          onClick={() => setUserMenuOpen((v) => !v)}
          className="w-full flex items-center gap-3 p-2 rounded-control hover:bg-[var(--ui-raised)] transition-colors duration-150 text-left"
          aria-expanded={userMenuOpen}
          aria-label="Open local session menu"
        >
          <div className="h-8 w-8 rounded-control border border-[var(--ui-hairline-strong)] bg-[var(--ui-sunken)] flex items-center justify-center text-[var(--ui-accent-text)] font-mono text-xs font-medium shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[var(--ui-text)] truncate">
              {clinicianProfile.name}
            </p>
            <p className="text-[11px] text-[var(--ui-text-muted)] truncate">
              {clinicianProfile.specialization}
            </p>
          </div>
          <ChevronDown
            strokeWidth={1.5}
            className={cn(
              'h-3.5 w-3.5 text-[var(--ui-text-muted)] transition-transform duration-150 shrink-0',
              userMenuOpen && 'rotate-180'
            )}
          />
        </button>

        {userMenuOpen && (
          <div className="absolute bottom-16 left-3 right-3 bg-[var(--ui-raised)] border border-[var(--ui-hairline-strong)] rounded-control shadow-xl p-1.5 z-30">
            <Link
              to="/"
              onClick={() => {
                setUserMenuOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--ui-text)] hover:bg-[var(--ui-surface)] rounded-control transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[var(--ui-text-muted)]" strokeWidth={1.5} />
              Landing Overview
            </Link>
            <Link
              to="/settings"
              onClick={() => {
                setUserMenuOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--ui-text)] hover:bg-[var(--ui-surface)] rounded-control transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5 text-[var(--ui-text-muted)]" strokeWidth={1.5} />
              Session Preferences
            </Link>
            <div className="my-1 border-t border-[var(--ui-hairline)]" />
            <button
              type="button"
              onClick={handleResetSession}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--ui-amber)] hover:bg-[var(--ui-amber-fill)]/10 rounded-control transition-colors text-left"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              Reset Local Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex h-screen w-64 flex-col border-r border-[var(--ui-hairline)] bg-[var(--ui-surface)]/85 backdrop-blur-sm shrink-0 sticky top-0 z-20">
      <SidebarNavContent layoutPrefix="desktop-sidebar" />
    </aside>
  );
}
