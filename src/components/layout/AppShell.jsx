import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { IS_MOCK_MODE } from '../../api';
import {
  getNavItemsForRole,
  getSecondaryLinksForRole,
  ROLE_LABELS,
} from '../../utils/navConfig';
import { LPlateMark } from '../ui';

export function AppShell() {
  const { user, logout, homePath } = useAuth();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems = getNavItemsForRole(user?.role);
  const secondaryLinks = getSecondaryLinksForRole(user?.role);
  const allLinks = [...navItems, ...secondaryLinks];

  const handleLogout = () => {
    setMoreOpen(false);
    logout();
    navigate('/login');
  };

  // On mobile: if total links <= 5, show all directly; otherwise show 4 + "More" sheet
  const hasMoreMenu = allLinks.length > 5;
  const mobileBarItems = hasMoreMenu ? navItems.slice(0, 4) : navItems;

  return (
    <div className="flex min-h-screen flex-col bg-paper text-asphalt">
      {/* Slim Top Bar (desktop primary nav + mobile brand bar) */}
      <header className="no-print sticky top-0 z-40 bg-asphalt text-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:px-5 lg:px-6">
          {/* Brand */}
          <Link
            to={homePath}
            className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 focus-visible:outline-signal"
          >
            <LPlateMark size={30} />
            <div className="leading-none">
              <span className="block font-display text-base font-black tracking-tight text-white">
                First<span className="text-signal">Gear</span>
              </span>
              <span className="mt-0.5 hidden items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/70 sm:flex">
                <MapPin className="h-2.5 w-2.5 text-signal" aria-hidden="true" />
                Pune • MH-12/14
              </span>
            </div>
          </Link>

          {/* Desktop Slim Top Nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-display text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-signal text-asphalt'
                        : 'text-white/85 hover:bg-asphalt-light hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right User Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {IS_MOCK_MODE && (
              <span
                className="hidden rounded-full border border-signal/50 bg-signal/15 px-2 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wider text-signal xl:inline-block"
                title="Running with realistic sample data. Set VITE_API_URL to connect Spring Boot."
              >
                Demo Data
              </span>
            )}
            <div className="hidden text-right leading-tight lg:block">
              <p className="text-xs font-bold text-white">{user?.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-signal">
                {ROLE_LABELS[user?.role] || user?.role}
              </p>
            </div>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-signal bg-asphalt-light font-display text-xs font-black text-signal lg:hidden"
              title={`${user?.name} (${ROLE_LABELS[user?.role]})`}
            >
              {user?.avatarInitials || 'FG'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-asphalt-light px-2.5 text-xs font-bold text-white hover:border-signal hover:text-signal"
              aria-label="Sign out or switch role"
              title="Switch role / Sign out"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Switch Role</span>
            </button>
          </div>
        </div>

        {/* Dashed yellow road center line */}
        <div className="road-dash-x h-[3px] w-full bg-asphalt-soft/60" aria-hidden="true" />

        {/* Slim Desktop Secondary Strip for Office/Owner extra pages (Enroll, Licences, etc.) */}
        {secondaryLinks.length > 0 && (
          <nav
            aria-label="Office tools"
            className="hidden border-b border-asphalt/15 bg-paper-warm md:block"
          >
            <div className="mx-auto flex max-w-7xl items-center gap-1.5 px-5 py-1.5 lg:px-6">
              <span className="mr-1 font-display text-[10px] font-black uppercase tracking-wider text-muted">
                Quick Tools:
              </span>
              {secondaryLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-display text-xs font-extrabold transition-colors ${
                        isActive
                          ? 'border-asphalt bg-asphalt text-signal'
                          : 'border-paper-line bg-white text-asphalt hover:border-asphalt'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 pb-24 pt-4 sm:px-5 sm:pt-6 md:pb-10 lg:px-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Tab Bar (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 border-t-2 border-signal bg-asphalt text-white md:hidden"
      >
        <div
          className="mx-auto grid max-w-lg"
          style={{
            gridTemplateColumns: `repeat(${mobileBarItems.length + (hasMoreMenu ? 1 : 0)}, minmax(0, 1fr))`,
          }}
        >
          {mobileBarItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center transition-colors ${
                    isActive
                      ? 'bg-signal text-asphalt'
                      : 'text-white/80 hover:bg-asphalt-light hover:text-white'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-[11px] font-extrabold leading-tight">
                  {item.label}
                </span>
              </NavLink>
            );
          })}

          {hasMoreMenu && (
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center transition-colors ${
                moreOpen
                  ? 'bg-signal text-asphalt'
                  : 'text-white/80 hover:bg-asphalt-light hover:text-white'
              }`}
            >
              {moreOpen ? (
                <X className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span className="font-display text-[11px] font-extrabold leading-tight">More</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile "More" Drawer Sheet for Office & Owner secondary links */}
      {moreOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end bg-asphalt/60 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="More pages"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="pb-safe w-full rounded-t-2xl border-t-4 border-signal bg-paper p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-black text-asphalt">
                All {ROLE_LABELS[user?.role]} Pages
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-asphalt bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {allLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl border-2 px-3 py-3 font-display text-xs font-black ${
                        isActive
                          ? 'border-asphalt bg-signal text-asphalt'
                          : 'border-paper-line bg-white text-asphalt'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
