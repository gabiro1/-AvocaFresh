import { useCallback, useEffect, useState } from 'react';
import { Shield, Plus, Pencil, Trash2, GripVertical, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog';
import { roleService } from '../../services/roleService';
import { PERMISSIONS } from '../../constants';
import { formatDate } from '../../lib/utils';

const ALL_PERMISSIONS = Object.entries(PERMISSIONS).map(([key, value]) => ({ key, value, group: value.split(':')[0] }));
const permissionGroups = [...new Set(ALL_PERMISSIONS.map((p) => p.group))];

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [form, setForm] = useState({ name: '', label: '', description: '', permissions: [], sortOrder: 0 });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await roleService.list();
      if (res.success) { setRoles(res.data); setError(''); }
      else setError(res.error?.message || 'Failed to load roles');
    } catch { setError('Failed to load roles'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditingRole(null);
    setForm({ name: '', label: '', description: '', permissions: [], sortOrder: roles.length });
    setDialogOpen(true);
  }

  function openEdit(role) {
    setEditingRole(role);
    setForm({ name: role.name, label: role.label, description: role.description || '', permissions: role.permissions || [], sortOrder: role.sortOrder });
    setDialogOpen(true);
  }

  function togglePermission(perm) {
    setForm((f) => ({ ...f, permissions: f.permissions.includes(perm) ? f.permissions.filter((p) => p !== perm) : [...f.permissions, perm] }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      let res;
      if (editingRole) {
        res = await roleService.update(editingRole.id, { label: form.label, description: form.description, permissions: form.permissions, sortOrder: form.sortOrder });
      } else {
        res = await roleService.create({ name: form.name, label: form.label, description: form.description, permissions: form.permissions, sortOrder: form.sortOrder });
      }
      if (res.success) { toast.success(editingRole ? 'Role updated' : 'Role created'); setDialogOpen(false); load(); }
      else toast.error(res.error?.message || 'Save failed');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  }

  async function handleDelete(role) {
    const res = await roleService.remove(role.id);
    if (res.success) { toast.success('Role deleted'); setDeleteConfirm(null); load(); }
    else toast.error(res.error?.message || 'Delete failed');
  }

  return (
    <div>
      <PageHeader title="Roles & Permissions" description="Manage roles and configure what each role can access." action={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Create role</Button>} />

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? Array.from({ length: 3 }, (_, i) => <Card key={i}><CardHeader><div className="h-5 w-32 animate-pulse rounded bg-muted" /></CardHeader><CardContent><div className="h-4 w-48 animate-pulse rounded bg-muted" /></CardContent></Card>) : roles.map((role) => (
          <Card key={role.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{role.label}</CardTitle>
                    <p className="text-xs text-muted-foreground">{role.name}</p>
                  </div>
                </div>
                {role.isSystem && <Badge variant="secondary" className="text-[10px]"><Lock className="mr-1 h-3 w-3" />System</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              {role.description && <p className="mb-3 text-sm text-muted-foreground">{role.description}</p>}
              <div className="mb-3 flex flex-wrap gap-1">
                {(role.permissions || []).slice(0, 6).map((p) => <Badge key={p} variant="outline" className="text-[10px]">{p}</Badge>)}
                {(role.permissions || []).length > 6 && <Badge variant="outline" className="text-[10px]">+{(role.permissions || []).length - 6} more</Badge>}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{formatDate(role.createdAt)}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(role)}><Pencil className="h-3.5 w-3.5" /></Button>
                  {!role.isSystem && <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteConfirm(role)}><Trash2 className="h-3.5 w-3.5" /></Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogTitle>{editingRole ? `Edit ${editingRole.label}` : 'Create role'}</DialogTitle>
          <DialogDescription>{editingRole ? 'Update the role label, description, and permissions.' : 'Define a new role with a unique name and permissions.'}</DialogDescription>
          <form className="mt-4 space-y-4" onSubmit={handleSave}>
            {!editingRole && (
              <div className="space-y-1">
                <label className="text-sm font-medium">Role name</label>
                <Input placeholder="e.g. WAREHOUSE_MANAGER" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <p className="text-xs text-muted-foreground">Unique identifier. Will be stored uppercase with underscores.</p>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-sm font-medium">Display label</label>
              <Input placeholder="e.g. Warehouse Manager" required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Description <span className="text-muted-foreground">(optional)</span></label>
              <Input placeholder="Brief description of this role" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Sort order</label>
              <Input type="number" min="0" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="w-24" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissions</label>
              <div className="flex items-center gap-2 mb-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, permissions: ALL_PERMISSIONS.map((p) => p.value) })}>Select all</Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, permissions: [] })}>Clear all</Button>
                <span className="text-xs text-muted-foreground">{form.permissions.length} selected</span>
              </div>
              {permissionGroups.map((group) => (
                <div key={group} className="rounded-lg border p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_PERMISSIONS.filter((p) => p.group === group).map((perm) => (
                      <label key={perm.value} className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors ${form.permissions.includes(perm.value) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}>
                        <input type="checkbox" className="sr-only" checked={form.permissions.includes(perm.value)} onChange={() => togglePermission(perm.value)} />
                        {perm.value}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : editingRole ? 'Update role' : 'Create role'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogTitle>Delete role</DialogTitle>
          <DialogDescription>Are you sure you want to delete <strong>{deleteConfirm?.label}</strong>? This cannot be undone.</DialogDescription>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
