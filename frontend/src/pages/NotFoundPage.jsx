import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowLeft, Home, Search, Leaf } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';

const floating = {
  animate: { y: [0, -12, 0], rotate: [0, 3, -3, 0] },
  transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
};

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

const suggestions = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Dashboard', to: '/dashboard', icon: Search },
];

export default function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const goBack = () => navigate(-1);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/20" />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/10" />
      </div>

      <m.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex flex-col items-center text-center"
      >
        {/* Floating avocado illustration */}
        <m.div {...floating} className="mb-6">
          <div className="relative">
            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/5 ring-1 ring-primary/10">
              <Leaf className="h-14 w-14 text-primary/60" />
            </div>
            <div className="absolute -bottom-2 left-1/2 h-4 w-20 -translate-x-1/2 rounded-full bg-primary/5 blur-md" />
          </div>
        </m.div>

        {/* 404 with glitch effect */}
        <m.div variants={fadeUp} className="relative">
          <h1
            className={`font-display text-[8rem] font-bold leading-none tracking-tighter text-foreground/10 transition-all duration-100 ${
              glitch ? 'translate-x-1 text-primary/20' : ''
            }`}
            aria-label="404"
          >
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-semibold uppercase tracking-widest text-muted-foreground">Page Not Found</span>
          </div>
        </m.div>

        {/* Message */}
        <m.p variants={fadeUp} className="mt-4 max-w-md text-muted-foreground">
          The page you're looking for doesn't exist, has been moved, or is temporarily unavailable.
        </m.p>

        {/* Suggestions */}
        <m.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={goBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />Go Back
          </Button>
          {suggestions.map((s) => {
            const Icon = s.icon;
            return (
              <Button key={s.to} asChild variant="outline" size="sm" className="gap-2">
                <Link to={s.to}><Icon className="h-4 w-4" />{s.label}</Link>
              </Button>
            );
          })}
          {user?.role && user.role !== 'CLIENT' && (
            <Button asChild size="sm" className="gap-2">
              <Link to="/dashboard"><Home className="h-4 w-4" />Dashboard</Link>
            </Button>
          )}
        </m.div>

        {/* Footer hint */}
        <m.p variants={fadeUp} className="mt-12 text-xs text-muted-foreground/50">
          If you believe this is an error, contact your administrator.
        </m.p>
      </m.div>
    </div>
  );
}
