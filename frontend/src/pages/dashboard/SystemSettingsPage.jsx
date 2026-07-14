import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Building2, Bell, Shield, RotateCcw, Save, Loader2, ChevronRight, Lock } from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Skeleton } from '../../components/ui/skeleton';
import { Badge } from '../../components/ui/badge';

const ALL_GROUPS = [
  { key: 'company', label: 'Company', icon: Building2, description: 'Company profile and contact information' },
  { key: 'operations', label: 'Operations', icon: Loader2, description: 'Production and quality control settings' },
  { key: 'notifications', label: 'Notifications', icon: Bell, description: 'Alert and notification preferences' },
  { key: 'security', label: 'Security', icon: Shield, description: 'Session and authentication settings' },
];

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
        checked ? 'bg-primary' : 'bg-muted'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );
}

function SettingRow({ setting, onChange }) {
  const { key, value, label, readonly } = setting;
  const isBool = typeof value === 'boolean';
  const isNum = typeof value === 'number';

  if (isBool) {
    return (
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground">{key}</p></div>
          {readonly && <Lock className="h-3 w-3 text-muted-foreground" />}
        </div>
        <Toggle checked={value} onChange={(v) => onChange(key, v)} disabled={readonly} />
      </div>
    );
  }

  return (
    <div className="space-y-1.5 py-3">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium">{label}</label>
        {readonly && <Lock className="h-3 w-3 text-muted-foreground" />}
      </div>
      <p className="text-xs text-muted-foreground mb-1">{key}</p>
      <Input
        type={isNum ? 'number' : 'text'}
        value={value}
        onChange={(e) => onChange(key, isNum ? Number(e.target.value) : e.target.value)}
        className="max-w-md"
        disabled={readonly}
      />
    </div>
  );
}

export default function SystemSettingsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [changed, setChanged] = useState(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await settingsService.getAll();
      if (!r.success) throw new Error(r.error?.message);
      setSettings(r.data);
      const groups = [...new Set(r.data.map((s) => s.group))];
      if (groups.length && !activeGroup) setActiveGroup(groups[0]);
    } catch (e) { toast.error(e.message || 'Failed to load settings'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleChange = (key, value) => {
    setSettings((prev) => prev.map((s) => s.key === key ? { ...s, value } : s));
    setChanged((prev) => new Set([...prev, key]));
  };

  const save = async () => {
    setSaving(true);
    try {
      const toSave = settings.filter((s) => changed.has(s.key) && !s.readonly).map(({ key, value }) => ({ key, value }));
      if (!toSave.length) { toast.info('No changes to save'); setSaving(false); return; }
      const r = await settingsService.updateMany(toSave);
      if (!r.success) throw new Error(r.error?.message);
      setSettings(r.data);
      setChanged(new Set());
      toast.success('Settings saved');
    } catch (e) { toast.error(e.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const resetDefaults = async () => {
    if (!confirm('Reset editable settings to defaults?')) return;
    try {
      const r = await settingsService.resetDefaults();
      if (!r.success) throw new Error(r.error?.message);
      setSettings(r.data);
      setChanged(new Set());
      toast.success('Settings reset to defaults');
    } catch (e) { toast.error(e.message || 'Reset failed'); }
  };

  const availableGroups = [...new Set(settings.map((s) => s.group))];
  const groups = ALL_GROUPS.filter((g) => availableGroups.includes(g.key));
  const groupSettings = settings.filter((s) => s.group === activeGroup);
  const currentGroup = groups.find((g) => g.key === activeGroup);
  const editableCount = settings.filter((s) => !s.readonly && changed.has(s.key)).length;

  if (loading) return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <Skeleton className="h-64" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure settings for your role.</p>
        </div>
        <div className="flex items-center gap-2">
          {editableCount > 0 && <Badge variant="secondary">{editableCount} unsaved</Badge>}
          <Button variant="outline" size="sm" onClick={resetDefaults} className="gap-2"><RotateCcw className="h-3.5 w-3.5" />Reset</Button>
          <Button size="sm" onClick={save} disabled={saving || editableCount === 0} className="gap-2">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <nav className="space-y-1">
          {groups.map((g) => {
            const Icon = g.icon;
            const isActive = g.key === activeGroup;
            const count = settings.filter((s) => s.group === g.key && !s.readonly && changed.has(s.key)).length;
            const allReadonly = settings.filter((s) => s.group === g.key).every((s) => s.readonly);
            return (
              <button
                key={g.key}
                onClick={() => setActiveGroup(g.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 text-left">{g.label}</span>
                {allReadonly && <Lock className="h-3 w-3 text-muted-foreground" />}
                {count > 0 && <Badge variant="secondary" className="h-5 px-1.5 text-xs">{count}</Badge>}
                {isActive && <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {currentGroup && <currentGroup.icon className="h-5 w-5" />}
              {currentGroup?.label} Settings
            </CardTitle>
            <CardDescription>{currentGroup?.description}</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {groupSettings.map((s) => (
              <SettingRow key={s.key} setting={s} onChange={handleChange} />
            ))}
            {groupSettings.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No settings available for this group.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
