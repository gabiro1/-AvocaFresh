import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Shield, Clock, Lock, Smartphone, CheckCircle, Save, X } from 'lucide-react';
import { selfService } from '../../services/selfService';
import { ROLES } from '../../constants';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../lib/utils';

const roleLabel = (v) => v?.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (x) => x.toUpperCase());
const initialsFor = (name) => name?.trim().split(/\s+/).map((p) => p[0]).join('').toUpperCase().slice(0, 2) || '?';
const ROLES_LABEL = {
  ADMIN: { label: 'Admin' }, EXECUTIVE: { label: 'Executive' }, OPERATIONS: { label: 'Operations' },
  QUALITY_CONTROL: { label: 'Quality Control' }, SALES: { label: 'Sales' }, IMPACT_MANAGER: { label: 'Impact Manager' },
};

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-sm">{value || '—'}</span>
    </div>
  );
}

function Field({ label, error, ...props }) {
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium text-foreground/80">{label}</span>
      <Input {...props} />
      {error && <span className="text-xs text-destructive">{error}</span>}
    </label>
  );
}

export default function StaffProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await selfService.getProfile();
      if (!r.success) throw new Error(r.error?.message);
      setProfile(r.data);
      setName(r.data.name || '');
      setPhone(r.data.customer?.phone || '');
    } catch (e) { setError(e.message || 'Unable to load profile'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await selfService.updateProfile({ name, phone: phone || undefined });
      if (!r.success) throw new Error(r.error?.message || 'Update failed');
      toast.success('Profile updated');
      setEditing(false);
      await load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    if (newPw.length < 8) { setPwError('Password must be at least 8 characters'); return; }
    setChangingPw(true);
    try {
      const r = await selfService.changePassword({ currentPassword: currentPw, newPassword: newPw });
      if (!r.success) throw new Error(r.error?.message || 'Password change failed');
      toast.success('Password changed successfully');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (e) { setPwError(e.message); toast.error(e.message); }
    finally { setChangingPw(false); }
  };

  const roleInfo = ROLES_LABEL[user?.role] || { label: roleLabel(user?.role) };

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
        <Button variant={editing ? 'destructive' : 'default'} size="sm" onClick={() => { setEditing(!editing); if (editing) { setName(p.name || ''); setPhone(p.customer?.phone || ''); } }} className="gap-2 shrink-0">
          {editing ? <><X className="h-4 w-4" />Cancel</> : <><Pencil className="h-4 w-4" />Edit Profile</>}
        </Button>
      </div>

      {/* Hero banner */}
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" aria-hidden="true" />
        <CardContent className="relative flex items-center gap-4 p-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground">{initialsFor(p.name)}</div>
          <div>
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="text-sm text-muted-foreground">{roleInfo?.label}</p>
            <p className="text-sm text-muted-foreground">{p.email}</p>
            <div className="mt-2 flex items-center gap-3">
              <Badge variant="secondary" className="gap-1"><CheckCircle className="h-3 w-3" />{roleLabel(p.accountStatus) || 'Active'}</Badge>
              <span className="text-xs text-muted-foreground">{roleInfo?.label} Workspace</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information + Account Information */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Personal Information</CardTitle></CardHeader>
          <CardContent>
            {editing ? (
              <form className="space-y-4" onSubmit={saveProfile}>
                <Field label="Full Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
                <Field label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={40} placeholder="+250 788 123 456 or 0788 123 456" />
                <Button type="submit" size="sm" disabled={saving} className="gap-2"><Save className="h-3.5 w-3.5" />{saving ? 'Saving...' : 'Save Changes'}</Button>
              </form>
            ) : (
              <dl className="space-y-4">
                <InfoRow label="Full Name" value={p.name} />
                <InfoRow label="Phone" value={p.customer?.phone || '—'} />
              </dl>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-4"><CardTitle className="text-sm font-semibold uppercase tracking-wider">Account Information</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-4">
              <InfoRow label="Email" value={p.email} />
              <InfoRow label="Role" value={roleInfo?.label} />
              <InfoRow label="Status" value={<Badge variant="secondary" className="gap-1"><CheckCircle className="h-3 w-3" />{roleLabel(p.accountStatus) || 'Active'}</Badge>} />
              <InfoRow label="Member Since" value={formatDate(p.createdAt)} />
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Security + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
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
                <div><p className="text-sm font-medium">Two-Factor Authentication</p><p className="text-xs text-muted-foreground">Not enabled</p></div>
              </div>
              <Button variant="outline" size="sm" onClick={() => toast.info('2FA coming soon')}>Enable 2FA</Button>
            </div>
          </CardContent>
        </Card>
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
                  <div><p className="text-sm">{item.label}</p><p className="text-xs text-muted-foreground">{item.time}</p></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
