import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ShieldOff, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function ForbiddenPage() {
  const { user } = useAuth();
  const destination = user?.role === 'CLIENT' ? '/' : '/dashboard';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-destructive/5 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-destructive/5 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/20" />
      </div>

      <m.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex flex-col items-center text-center"
      >
        <m.div variants={fadeUp}>
          <div className="relative mb-6">
            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-destructive/10 to-destructive/5 shadow-lg shadow-destructive/5 ring-1 ring-destructive/10">
              <ShieldOff className="h-14 w-14 text-destructive/60" />
            </div>
            <div className="absolute -bottom-2 left-1/2 h-4 w-20 -translate-x-1/2 rounded-full bg-destructive/5 blur-md" />
          </div>
        </m.div>

        <m.div variants={fadeUp}>
          <p className="text-sm font-semibold uppercase tracking-widest text-destructive/80">Access Denied</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Permission Required</h1>
        </m.div>

        <m.p variants={fadeUp} className="mt-4 max-w-md text-muted-foreground">
          Your account doesn't have permission to access this area. Contact your administrator to request access.
        </m.p>

        <m.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={() => window.history.back()} className="gap-2">
            <ArrowLeft className="h-4 w-4" />Go Back
          </Button>
          <Button asChild size="sm" className="gap-2">
            <Link to={destination}><Home className="h-4 w-4" />{user?.role === 'CLIENT' ? 'Home' : 'Dashboard'}</Link>
          </Button>
        </m.div>
      </m.div>
    </div>
  );
}
