import { useState, type ReactNode } from 'react';
import {
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Shield,
  Sun,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ToastViewport } from '@/components/ui/toast-viewport';
import { AuthModal } from '@/features/auth/components/AuthModal';
import { useAuthActions, useAuthBootstrap } from '@/features/auth/hooks/use-auth';
import { env } from '@/lib/env';
import { useAuthStore } from '@/stores/auth-store';
import { useCityStore } from '@/stores/city-store';
import { resolveRenderedScheme, useThemeStore } from '@/stores/theme-store';
import { CityPickerModal } from './CityPickerModal';
import { HeaderSearchBar } from './HeaderSearchBar';

const CATEGORY_LINKS = [
  { label: 'Concerts', to: '/explore?category=CONCERTS' },
  { label: 'Sports', to: '/explore?category=SPORTS' },
  { label: 'Comedy', to: '/explore?category=COMEDY' },
  { label: 'Theatre', to: '/explore?category=THEATRE' },
  { label: 'Movies', to: '/explore?category=MOVIES' },
  { label: 'Workshops', to: '/explore?category=WORKSHOPS' },
];

export function AppShell({ children }: { children: ReactNode }) {
  useAuthBootstrap();

  const { user, openAuthModal } = useAuthStore();
  const { logoutMutation } = useAuthActions();
  const { cityName, openCityModal } = useCityStore();
  const { preference, toggleQuick } = useThemeStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const renderedDark = resolveRenderedScheme(preference) === 'dark';

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Tier 1 + Tier 2 Sticky Navy Header */}
      <header className="sticky top-0 z-40 bg-navy text-white shadow-sm">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:flex-nowrap">
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{env.VITE_APP_NAME}</span>
          </Link>

          <div className="order-3 w-full md:order-2 md:flex-1 md:px-4">
            <HeaderSearchBar />
          </div>

          <div className="order-2 flex items-center gap-2 md:order-3">
            <button
              type="button"
              onClick={openCityModal}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/10"
            >
              <MapPin className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
              <span>{cityName}</span>
            </button>

            <button
              type="button"
              onClick={toggleQuick}
              aria-label={renderedDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            >
              {renderedDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1 pl-1 pr-3 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <Avatar name={user.fullName} className="h-7 w-7 text-[11px]" />
                  <span className="hidden max-w-[110px] truncate sm:inline">
                    {user.fullName.split(' ')[0]}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 top-11 z-50 w-56 rounded-card border bg-surface p-1.5 text-foreground shadow-elevated"
                  >
                    <div className="border-b px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.role}</p>
                    </div>
                    <Link
                      to="/favorites"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
                    >
                      <Heart className="h-4 w-4" aria-hidden="true" />
                      My Favorites
                    </Link>
                    <Link
                      to="/account"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
                    >
                      <UserIcon className="h-4 w-4" aria-hidden="true" />
                      Account Settings
                    </Link>
                    {(user.role === 'ORGANIZER' || user.role === 'ADMIN') && (
                      <Link
                        to="/organizer"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
                      >
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        Organizer Studio
                      </Link>
                    )}
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
                      >
                        <Shield className="h-4 w-4" aria-hidden="true" />
                        Admin Console
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logoutMutation.mutate();
                      }}
                      className="hover:bg-danger/10 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-danger"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button type="button" size="sm" onClick={() => openAuthModal('login')}>
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Tier 2 Category Bar */}
        <nav
          aria-label="Categories"
          className="hidden border-t border-white/10 bg-slate-900/70 md:block"
        >
          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-2 text-xs font-medium text-slate-200">
            <ul className="flex items-center gap-5">
              {CATEGORY_LINKS.map((cat) => {
                const isActive =
                  location.pathname === '/explore' &&
                  location.search.includes(cat.to.split('=')[1] ?? '');
                return (
                  <li key={cat.label}>
                    <Link
                      to={cat.to}
                      aria-current={isActive ? 'page' : undefined}
                      className={`transition-colors hover:text-white ${
                        isActive ? 'font-semibold text-indigo-300' : ''
                      }`}
                    >
                      {cat.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-5 text-slate-300">
              <Link to="/resale" className="hover:text-white">
                Resale
              </Link>
              <Link to="/organizer" className="hover:text-white">
                List Your Show
              </Link>
            </div>
          </div>
        </nav>
      </header>

      <main id="main-content" className="flex-1 pb-20 md:pb-12">
        {children}
      </main>

      {/* Dark Footer */}
      <footer className="hidden border-t border-white/10 bg-navy py-10 text-slate-300 md:block">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-4 sm:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold text-white">{env.VITE_APP_NAME}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Original Indian ticketing showcase built with PostgreSQL seat-level guarantees, Redis
              rate limiting, and accessible modern UI.
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-white">Discover</p>
            <div className="flex flex-col gap-1">
              <Link to="/explore?category=CONCERTS" className="hover:text-white">
                Concerts & Festivals
              </Link>
              <Link to="/explore?category=SPORTS" className="hover:text-white">
                T20 Cricket & Sports
              </Link>
              <Link to="/explore?category=COMEDY" className="hover:text-white">
                Stand-Up Comedy
              </Link>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-white">Tools & Links</p>
            <div className="flex flex-col gap-1">
              <Link to="/favorites" className="hover:text-white">
                My Favorites
              </Link>
              <Link to="/organizer" className="hover:text-white">
                Organizer Studio
              </Link>
              <Link to="/dev/ui" className="hover:text-white">
                UI Style Guide
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-surface py-1.5 text-[11px] font-medium md:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`
          }
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`
          }
        >
          <Compass className="h-5 w-5" aria-hidden="true" />
          <span>Explore</span>
        </NavLink>
        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`
          }
        >
          <Heart className="h-5 w-5" aria-hidden="true" />
          <span>Saved</span>
        </NavLink>
        <NavLink
          to="/account"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`
          }
        >
          <UserIcon className="h-5 w-5" aria-hidden="true" />
          <span>Profile</span>
        </NavLink>
      </nav>

      <CityPickerModal />
      <AuthModal />
      <ToastViewport />
    </div>
  );
}
