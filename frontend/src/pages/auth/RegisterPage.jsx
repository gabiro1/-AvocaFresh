import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../hooks/useAuth';
import { registerSchema } from '../../validations/schemas';
import { CLIENT_TYPES, PRODUCE_TYPES, REGISTERABLE_ROLES } from '../../constants';
import {
  Leaf, ArrowRight, Eye, EyeOff, Loader2, User, Mail, Lock, Building2, Phone,
  CheckCircle, Shield, Globe, Truck,
} from 'lucide-react';

const features = [
  { icon: Shield, text: 'International quality certifications' },
  { icon: Globe, text: 'Export to 15+ countries worldwide' },
  { icon: Truck, text: 'Full cold chain traceability' },
];

const benefits = [
  'Track request status and follow-up updates',
  'Direct access to sales team',
  'Custom pricing & volume discounts',
];

export default function RegisterPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    shouldUnregister: true,
    defaultValues: { role: 'CLIENT', clientType: 'FARMER', organizationName: '', phone: '', country: '', province: '', district: '', sector: '', produceTypes: [], estimatedVolume: '', memberCount: '' },
  });

  const passwordValue = watch('password', '');
  const role = watch('role');
  const clientType = watch('clientType');
  const isClient = role === 'CLIENT';
  const hasOperationalProfile = isClient && ['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS'].includes(clientType);

  const passwordChecks = [
    { label: 'At least 8 characters', met: passwordValue.length >= 8 },
    { label: 'Contains a letter', met: /[a-zA-Z]/.test(passwordValue) },
    { label: 'Contains a number', met: /\d/.test(passwordValue) },
  ];

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const isClient = data.role === 'CLIENT';
      const clientOnlyFields = ['clientType', 'organizationName', 'province', 'district', 'sector', 'produceTypes', 'estimatedVolume', 'memberCount'];
      const payload = Object.fromEntries(
        Object.entries(data).filter(([key, value]) => {
          if (value === '') return false;
          if (!isClient && clientOnlyFields.includes(key)) return false;
          return true;
        })
      );
      const result = await registerAccount(payload);
      if (result.success) {
        navigate('/', { replace: true });
      } else {
        setError(result.error?.message || 'Registration failed');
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
              Join Rwanda&apos;s<br />leading avocado<br />
              <span className="text-avoca-200">export network.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/90">
              Create your account and start sourcing premium Hass avocados directly from Rwandan farms.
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

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium text-white/90">Why register?</p>
            <ul className="mt-3 space-y-2.5">
              {benefits.map((b) => (
                <li key={b} className="flex items-center gap-2.5 text-sm text-white/90">
                  <CheckCircle className="h-4 w-4 shrink-0 text-avoca-300" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 text-sm text-white/70">
          &copy; {new Date().getFullYear()} AvocaFresh Ltd. All rights reserved.
        </div>

        <div className="auth-float absolute right-16 top-24 h-56 w-56 rounded-full bg-white/5 blur-3xl" />
        <div className="auth-float-delayed absolute bottom-40 left-12 h-40 w-40 rounded-full bg-avoca-300/10 blur-2xl" />
      </div>

      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-[420px]" style={{ animation: 'authSlideUp 0.5s ease-out' }}>
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">AvocaFresh</span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Create your account</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Get started in minutes. No credit card required.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" style={{ animation: 'authSlideUp 0.5s ease-out 0.1s both' }}>
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 text-sm text-destructive">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                  <span className="text-xs font-bold">!</span>
                </div>
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Full name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <input
                  {...register('name')}
                  placeholder="John Doe"
                  className="input-modern w-full pl-12"
                  autoComplete="name"
                />
              </div>
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@company.com"
                  className="input-modern w-full pl-12"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  className="input-modern w-full pl-12 pr-11"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}

              {passwordValue.length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                  {passwordChecks.map((check) => (
                    <div key={check.label} className="flex items-center gap-1.5">
                      <CheckCircle className={`h-3 w-3 ${check.met ? 'text-primary' : 'text-muted-foreground/40'}`} />
                      <span className={`text-xs ${check.met ? 'text-foreground/70' : 'text-muted-foreground/50'}`}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">I am registering as</label>
              <select {...register('role')} className="input-modern w-full">
                {REGISTERABLE_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
            </div>

            {isClient && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">Client type</label>
                <select {...register('clientType')} className="input-modern w-full">
                  {CLIENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
                {errors.clientType && <p className="text-xs text-destructive">{errors.clientType.message}</p>}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">Organization {isClient && clientType === 'FARMER' && <span className="text-muted-foreground">(optional)</span>}</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input
                    {...register('organizationName')}
                    placeholder="Organization name"
                    className="input-modern w-full pl-12"
                    autoComplete="organization"
                  />
                </div>
                {errors.organizationName && <p className="text-xs text-destructive">{errors.organizationName.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input
                    {...register('phone')}
                    placeholder="+1 234 567 890"
                    className="input-modern w-full pl-12"
                    autoComplete="tel"
                  />
                </div>
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Country</label>
              <input {...register('country')} placeholder="Rwanda" className="input-modern w-full" autoComplete="country-name" />
              {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
            </div>

            {hasOperationalProfile && (
              <div className="space-y-4 rounded-xl border p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground/80">Province</label>
                    <input {...register('province')} className="input-modern w-full" placeholder="Province" />
                    {errors.province && <p className="text-xs text-destructive">{errors.province.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground/80">District</label>
                    <input {...register('district')} className="input-modern w-full" placeholder="District" />
                    {errors.district && <p className="text-xs text-destructive">{errors.district.message}</p>}
                  </div>
                </div>
                {clientType === 'FARMER' && <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground/80">Sector <span className="text-muted-foreground">(optional)</span></label>
                    <input {...register('sector')} className="input-modern w-full" placeholder="Sector" />
                  </div>}
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium text-foreground/80">Produce types</legend>
                  <div className="flex flex-wrap gap-4">
                    {PRODUCE_TYPES.map((produce) => (
                      <label key={produce.value} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" value={produce.value} {...register('produceTypes')} className="accent-primary" />
                        {produce.label}
                      </label>
                    ))}
                  </div>
                  {errors.produceTypes && <p className="text-xs text-destructive">{errors.produceTypes.message}</p>}
                </fieldset>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80">Estimated volume <span className="text-muted-foreground">(optional)</span></label>
                  <input {...register('estimatedVolume')} type="number" min="0" step="any" className="input-modern w-full" placeholder="Annual estimate" />
                </div>
              </div>
            )}

            {isClient && clientType === 'COOPERATIVE' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">Number of members</label>
                <input {...register('memberCount')} type="number" min="1" className="input-modern w-full" placeholder="Member count" />
                {errors.memberCount && <p className="text-xs text-destructive">{errors.memberCount.message}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-modern flex w-full items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Create Account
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
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
