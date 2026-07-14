import { useCallback, useEffect, useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Pencil, Shield, Clock, Lock, Smartphone, CheckCircle, Save, X } from 'lucide-react';
import { accountService } from '../../services/accountService';
import { CLIENT_TYPES, PRODUCE_TYPES, ROLES } from '../../constants';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../lib/utils';

const optional = (max) => z.string().trim().max(max).optional();
const operational = ['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS'];
const schema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters').max(120),
  phone: optional(40), organizationName: optional(160), country: optional(100),
  clientType: z.enum(CLIENT_TYPES.map((x) => x.value)),
  province: optional(100), district: optional(100), sector: optional(100),
  produceTypes: z.array(z.enum(PRODUCE_TYPES.map((x) => x.value))).max(3).optional(),
  estimatedVolume: z.union([z.coerce.number().nonnegative(), z.literal('')]).optional(),
  memberCount: z.union([z.coerce.number().int().positive(), z.literal('')]).optional(),
}).superRefine((value, ctx) => {
  if (value.clientType !== 'FARMER' && !value.organizationName) ctx.addIssue({ code: 'custom', path: ['organizationName'], message: 'Organization name is required' });
  if (operational.includes(value.clientType)) {
    if (!value.province) ctx.addIssue({ code: 'custom', path: ['province'], message: 'Province is required' });
    if (!value.district) ctx.addIssue({ code: 'custom', path: ['district'], message: 'District is required' });
    if (!value.produceTypes?.length) ctx.addIssue({ code: 'custom', path: ['produceTypes'], message: 'Select at least one produce type' });
  }
  if (value.clientType === 'COOPERATIVE' && !value.memberCount) ctx.addIssue({ code: 'custom', path: ['memberCount'], message: 'Member count is required' });
});

const roleLabel = (v) => v?.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (x) => x.toUpperCase());
const initialsFor = (name) => name?.trim().split(/\s+/).map((p) => p[0]).join('').toUpperCase().slice(0, 2) || '?';

function Field({ label, error, ...props }) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium text-foreground/80">{label}</span>
      <Input {...props} />
      {error && <span className="text-xs text-destructive">{error.message}</span>}
    </label>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-sm">{value || '—'}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const { register, handleSubmit, reset, resetField, watch, formState: { errors, isSubmitting, isDirty } } = useForm({
    resolver: zodResolver(schema), shouldUnregister: true, defaultValues: { produceTypes: [] },
  });
  const type = watch('clientType');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await accountService.getProfile();
      if (!r.success) throw new Error(r.error?.message);
      setProfile(r.data);
      reset({
        name: r.data.name, phone: r.data.customer?.phone || '', organizationName: r.data.customer?.company || '',
        country: r.data.customer?.country || '', clientType: r.data.clientProfile?.clientType || 'OTHER',
        province: r.data.clientProfile?.province || '', district: r.data.clientProfile?.district || '',
        sector: r.data.clientProfile?.sector || '', produceTypes: r.data.clientProfile?.produceTypes || [],
        estimatedVolume: r.data.clientProfile?.estimatedVolume ?? '', memberCount: r.data.clientProfile?.memberCount ?? '',
      });
    } catch (e) { setError(e.message || 'Unable to load profile'); }
    finally { setLoading(false); }
  }, [reset]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!type) return;
    if (type !== 'FARMER') resetField('sector');
    if (type !== 'COOPERATIVE') resetField('memberCount');
    if (!operational.includes(type)) { for (const f of ['province', 'district', 'produceTypes', 'estimatedVolume']) resetField(f); }
  }, [type, resetField]);

  const submit = async (v) => {
    const payload = { name: v.name, phone: v.phone || null, organizationName: v.organizationName || null, country: v.country || null, clientType: v.clientType, sector: null, memberCount: null };
    if (operational.includes(v.clientType)) Object.assign(payload, { province: v.province, district: v.district, produceTypes: v.produceTypes, estimatedVolume: v.estimatedVolume === '' ? null : v.estimatedVolume });
    else Object.assign(payload, { province: null, district: null, produceTypes: [], estimatedVolume: null });
    if (v.clientType === 'FARMER') payload.sector = v.sector || null;
    if (v.clientType === 'COOPERATIVE') payload.memberCount = v.memberCount;
    const r = await accountService.updateProfile(payload);
    if (!r.success) throw new Error(r.error?.message || 'Update failed');
    toast.success('Profile updated');
    setEditing(false);
    await load();
  };

  const roleInfo = ROLES[user?.role] || ROLES.CLIENT;

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    if (newPw.length < 8) { setPwError('Password must be at least 8 characters'); return; }
    setChangingPw(true);
    try {
      const r = await accountService.changePassword({ currentPassword: currentPw, newPassword: newPw });
      if (!r.success) throw new Error(r.error?.message || 'Password change failed');
      toast.success('Password changed successfully');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (e) { setPwError(e.message); toast.error(e.message); }
    finally { setChangingPw(false); }
  };

  if (loading) return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
      <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-52" /><Skeleton className="h-52" /></div>
    </div>
  );

  if (error) return (
    <div className="mx-auto max-w-4xl">
      <Card><CardContent className="py-16 text-center"><p className="text-muted-foreground">{error}</p><Button className="mt-4" variant="outline" onClick={load}>Retry</Button></CardContent></Card>
    </div>
  );

  const p = profile || {};

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">My Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your account information and security.</p>
        </div>
        <Button variant={editing ? 'destructive' : 'default'} size="sm" onClick={() => setEditing(!editing)} className="gap-2 shrink-0">
          {editing ? <><X className="h-4 w-4" />Cancel</> : <><Pencil className="h-4 w-4" />Edit Profile</>}
        </Button>
      </div>

      {/* Hero banner */}
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" aria-hidden="true" />
        <CardContent className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">{initialsFor(p.name)}</div>
            <div>
              <h2 className="text-xl font-bold">{p.name}</h2>
              <p className="text-sm text-muted-foreground">{roleInfo?.label || roleLabel(p.role)}</p>
              <p className="text-sm text-muted-foreground">{p.email}</p>
              <div className="mt-2 flex items-center gap-3">
                <Badge variant="secondary" className="gap-1"><CheckCircle className="h-3 w-3" />Active</Badge>
                <span className="text-xs text-muted-foreground">{roleInfo?.label || roleLabel(p.role)} Workspace</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {error ? null : (
        <>
          {/* Personal Information + Account Information */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Personal Information */}
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Personal Information</CardTitle></CardHeader>
              <CardContent>
                {editing ? (
                  <form className="space-y-4" onSubmit={handleSubmit(async (v) => { try { await submit(v); } catch (e) { toast.error(e.message); } })}>
                    <Field label="Full Name" maxLength={120} {...register('name')} error={errors.name} />
                    <Field label="Phone" maxLength={40} {...register('phone')} error={errors.phone} placeholder="+250 788 123 456 or 0788 123 456" />
                    <Field label="Profile Photo" readOnly disabled placeholder="Change photo" className="opacity-50" />
                    <Button type="submit" size="sm" disabled={isSubmitting || !isDirty} className="gap-2"><Save className="h-3.5 w-3.5" />{isSubmitting ? 'Saving...' : 'Save Changes'}</Button>
                  </form>
                ) : (
                  <dl className="space-y-4">
                    <InfoRow label="Full Name" value={p.name} />
                    <InfoRow label="Phone" value={p.customer?.phone} />
                    <InfoRow label="Profile Photo" value="Default avatar" />
                  </dl>
                )}
              </CardContent>
            </Card>

            {/* Account Information */}
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Account Information</CardTitle></CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <InfoRow label="Email" value={p.email} />
                  <InfoRow label="Role" value={roleInfo?.label || roleLabel(p.role)} />
                  <InfoRow label="Status" value={<Badge variant="secondary" className="gap-1"><CheckCircle className="h-3 w-3" />{roleLabel(p.accountStatus) || 'Active'}</Badge>} />
                  <InfoRow label="Member Since" value={formatDate(p.createdAt)} />
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Security + Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Security */}
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Security</CardTitle></CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={changePassword}>
                  <Field label="Current Password" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
                  <Field label="New Password" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required />
                  <Field label="Confirm New Password" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required />
                  {pwError && <p className="text-sm text-destructive">{pwError}</p>}
                  <Button type="submit" size="sm" disabled={changingPw || !currentPw || !newPw || !confirmPw} className="gap-2">
                    <Lock className="h-3.5 w-3.5" />{changingPw ? 'Changing...' : 'Change Password'}
                  </Button>
                </form>
                <div className="mt-5 h-px bg-border" />
                <div className="mt-5 flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted"><Smartphone className="h-4 w-4 text-muted-foreground" /></div>
                    <div>
                      <p className="text-sm font-medium">Two-Factor Authentication</p>
                      <p className="text-xs text-muted-foreground">Not enabled</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => toast.info('2FA coming soon')}>Enable 2FA</Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Recent Activity</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { icon: CheckCircle, label: 'Signed in', time: 'Today, 09:42' },
                    { icon: Shield, label: 'Viewed dashboard', time: 'Today, 09:45' },
                    { icon: Clock, label: 'Updated profile', time: 'Yesterday, 16:20' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted"><item.icon className="h-3.5 w-3.5 text-muted-foreground" /></div>
                      <div>
                        <p className="text-sm">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
