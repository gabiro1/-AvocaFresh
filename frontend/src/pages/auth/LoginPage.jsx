import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Leaf, ArrowRight, Eye, EyeOff, Loader2, Shield, Globe, Truck } from 'lucide-react';

const features = [
  { icon: Shield, text: 'International quality certifications' },
  { icon: Globe, text: 'Export to 15+ countries worldwide' },
  { icon: Truck, text: 'Full cold chain traceability' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await login({ email, password });
      if (response.success) {
        const role = response.data?.user?.role;
        const previous = location.state?.from;
        const publicPaths = ['/', '/about', '/technology', '/how-it-works', '/produce', '/impact', '/partners', '/contact', '/request-product'];
        const pathname = typeof previous === 'string' ? previous.split('?')[0] : '';
        const safePublicPath = typeof previous === 'string' && !previous.startsWith('//') && !previous.includes('\\') && publicPaths.includes(pathname) ? previous : '/';
        navigate(role === 'CLIENT' ? safePublicPath : '/dashboard', { replace: true });
      } else {
        setError(response.error?.message || 'Invalid email or password');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=1400&h=900&fit=crop&crop=center)' }} />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/80" />
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AvocaFresh</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-8" style={{ animation: 'authSlideRight 0.6s ease-out' }}>
          <div>
            <h1 className="text-4xl font-bold leading-tight text-white">
              From Rwandan<br />orchards to<br />
              <span className="text-avoca-200">global markets.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/90">
              Sign in to manage requests, follow status updates, and connect with Rwanda&apos;s finest avocado supply chain.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((f, i) => (
              <div
                key={f.text}
                className="flex items-center gap-3"
                style={{ animation: `authSlideRight 0.5s ease-out ${0.2 + i * 0.1}s both` }}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                  <f.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-medium text-white/90">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          &copy; {new Date().getFullYear()} AvocaFresh Ltd. All rights reserved.
        </div>

        <div className="auth-float absolute right-12 top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="auth-float-delayed absolute bottom-32 left-8 h-48 w-48 rounded-full bg-avoca-300/10 blur-2xl" />
      </div>

      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-[400px]" style={{ animation: 'authSlideUp 0.5s ease-out' }}>
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">AvocaFresh</span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your credentials to access your account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" style={{ animation: 'authSlideUp 0.5s ease-out 0.1s both' }}>
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 text-sm text-destructive">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                  <span className="text-xs font-bold">!</span>
                </div>
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="input-modern w-full"
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground/80">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:text-primary/80 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="input-modern w-full pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-modern flex w-full items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 space-y-4">
            <div className="auth-divider">
              <span>or continue with</span>
            </div>
            <button
              type="button"
              className="btn-modern flex w-full items-center justify-center gap-3 border bg-background text-foreground hover:bg-accent"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground" style={{ animation: 'authFadeIn 0.5s ease-out 0.3s both' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary hover:text-primary/80 transition-colors">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
