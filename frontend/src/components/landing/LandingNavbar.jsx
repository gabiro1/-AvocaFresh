import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  const links = [
    { href: '#technology', label: 'Technology' },
    { href: '#process', label: 'How It Works' },
    { href: '#impact', label: 'Impact' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <m.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-background/90 shadow-[0_1px_0_0_hsl(var(--border)/0.5)] backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground">
            <span className="text-[10px] font-bold text-background">AF</span>
          </div>
          <span className="font-display text-sm font-semibold tracking-tight">AvocaFresh</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to={user.role === 'CLIENT' ? '/account' : '/dashboard'}
              className="hidden text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground md:block"
            >
              {user.role === 'CLIENT' ? 'Account' : 'Dashboard'}
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground md:block"
            >
              Sign in
            </Link>
          )}
          <Link
            to="/request-product"
            className="rounded-full bg-foreground px-4 py-1.5 text-[13px] font-medium text-background transition-all hover:bg-foreground/85"
          >
            Request AvocaFresh
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border/40 bg-background/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1 p-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
                >
                  {l.label}
                </a>
              ))}
              <div className="my-2 h-px bg-border/50" />
              <Link to="/request-product" onClick={() => setOpen(false)} className="rounded-lg bg-foreground px-3 py-2.5 text-center text-sm font-medium text-background">
                Request AvocaFresh
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  );
}
