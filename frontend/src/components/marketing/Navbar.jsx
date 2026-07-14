import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import UserDropdown from './UserDropdown';
import NotificationBell from '../account/NotificationBell';
import ThemeToggle from '../ui/ThemeToggle';

const navLinks = [
  { to: '/about', label: 'About' },
  { to: '/technology', label: 'Technology' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/produce', label: 'Produce' },
  { to: '/impact', label: 'Impact' },
  { to: '/partners', label: 'Partners' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h, { passive: true });
    h();
    return () => window.removeEventListener('scroll', h);
  }, []);

  const dark = transparent || isHome;

  return (
    <m.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-x-0 top-0 z-50 h-14"
    >
      {/* Background layer — transition on THIS element */}
      <div
        className={`absolute inset-0 transition-all duration-300 ease-out ${
          transparent
            ? 'bg-transparent backdrop-blur-none'
            : isHome
              ? 'backdrop-blur-[14px]'
              : 'bg-background/95 backdrop-blur-xl'
        }`}
        style={
          !transparent && isHome
            ? {
                backgroundColor: 'rgba(0, 0, 0, 0.94)',
                boxShadow: '0 1px 0 0 rgba(255, 255, 255, 0.08)',
              }
            : !transparent && !isHome
              ? {
                  boxShadow: '0 1px 0 0 hsl(var(--border) / 0.4)',
                }
              : undefined
        }
        aria-hidden="true"
      />

      <nav className="relative mx-auto flex h-full max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-200"
            style={{
              backgroundColor: dark ? '#ffffff' : 'hsl(var(--foreground))',
            }}
          >
            <span
              className="text-[10px] font-bold transition-colors duration-200"
              style={{ color: dark ? '#000000' : 'hsl(var(--background))' }}
            >
              AF
            </span>
          </div>
          <span
            className="font-display text-sm font-semibold tracking-tight transition-colors duration-200"
            style={{ color: dark ? '#ffffff' : 'hsl(var(--foreground))' }}
          >
            AvocaFresh
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`text-[13px] font-medium transition-colors duration-200 ${
                  dark
                    ? active
                      ? 'text-white'
                      : 'text-white/60 hover:text-white'
                    : active
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <ThemeToggle className="hidden md:inline-flex" navbarDark={dark} />
          {user ? (
            <>
              {user.role === 'CLIENT' ? (
                <Link
                  to="/account"
                  className={`hidden text-[13px] font-medium transition-colors duration-200 md:block ${
                    dark ? 'text-white/60 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  My Account
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className={`hidden text-[13px] font-medium transition-colors duration-200 md:block ${
                    dark ? 'text-white/60 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Dashboard
                </Link>
              )}
              <NotificationBell />
              <UserDropdown />
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`hidden text-[13px] font-medium transition-colors duration-200 md:block ${
                  dark ? 'text-white/60 hover:text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Sign in
              </Link>
              <Link
                to="/request-product"
                className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                  dark
                    ? 'bg-white text-black hover:bg-white/90'
                    : 'bg-foreground text-background hover:bg-foreground/85'
                }`}
              >
                Request AvocaFresh
              </Link>
            </>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="marketing-mobile-menu"
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-200 md:hidden ${
              dark ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            id="marketing-mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`relative overflow-hidden border-t md:hidden ${
              dark
                ? 'border-white/10 bg-black/97 backdrop-blur-xl'
                : 'border-border/40 bg-background/95 backdrop-blur-xl'
            }`}
          >
            <div className="flex flex-col gap-1 p-4">
              {navLinks.map((l) => {
                const active = pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      dark
                        ? active
                          ? 'bg-white/10 text-white'
                          : 'text-white/60 hover:bg-white/5 hover:text-white'
                        : active
                          ? 'bg-muted text-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
              <div className={`my-2 h-px ${dark ? 'bg-white/10' : 'bg-border/50'}`} />
              <div className="flex items-center justify-center py-1">
                <ThemeToggle navbarDark={dark} />
              </div>
              <div className={`my-2 h-px ${dark ? 'bg-white/10' : 'bg-border/50'}`} />
              {user ? (
                user.role === 'CLIENT' ? (
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-center text-sm font-semibold ${
                      dark ? 'bg-white text-black' : 'bg-foreground text-background'
                    }`}
                  >
                    My Account
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-center text-sm font-semibold ${
                      dark ? 'bg-white text-black' : 'bg-foreground text-background'
                    }`}
                  >
                    Dashboard
                  </Link>
                )
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      dark
                        ? 'text-white/60 hover:bg-white/5 hover:text-white'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/request-product"
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-center text-sm font-semibold ${
                      dark ? 'bg-white text-black' : 'bg-foreground text-background'
                    }`}
                  >
                    Request AvocaFresh
                  </Link>
                </>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  );
}
