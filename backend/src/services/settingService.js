import prisma from '../config/prisma.js';

const DEFAULTS = [
  { key: 'company_name', value: 'AvocaFresh Ltd', group: 'company', label: 'Company Name' },
  { key: 'company_email', value: 'info@avocafresh.rw', group: 'company', label: 'Contact Email' },
  { key: 'company_phone', value: '+250 788 000 000', group: 'company', label: 'Contact Phone' },
  { key: 'company_address', value: 'Kigali, Rwanda', group: 'company', label: 'Address' },
  { key: 'coating_enabled', value: true, group: 'operations', label: 'Coating Production Active' },
  { key: 'max_batch_size_kg', value: 5000, group: 'operations', label: 'Max Batch Size (kg)' },
  { key: 'quality_auto_approve', value: false, group: 'operations', label: 'Auto-approve QC Pass' },
  { key: 'email_notifications', value: true, group: 'notifications', label: 'Email Notifications' },
  { key: 'request_alerts', value: true, group: 'notifications', label: 'New Request Alerts' },
  { key: 'batch_alerts', value: true, group: 'notifications', label: 'Batch Status Alerts' },
  { key: 'session_timeout_minutes', value: 480, group: 'security', label: 'Session Timeout (minutes)' },
  { key: 'require_2fa', value: false, group: 'security', label: 'Require 2FA for Staff' },
];

const ROLE_ACCESS = {
  ADMIN:             { company: 'edit', operations: 'edit', notifications: 'edit', security: 'edit' },
  EXECUTIVE:         { company: 'view', operations: null,  notifications: 'edit', security: 'edit' },
  OPERATIONS:        { company: null,   operations: 'edit', notifications: 'edit', security: 'edit' },
  QUALITY_CONTROL:   { company: null,   operations: 'view', notifications: 'edit', security: 'edit' },
  SALES:             { company: 'edit', operations: null,  notifications: 'edit', security: 'edit' },
  IMPACT_MANAGER:    { company: null,   operations: null,  notifications: 'edit', security: 'edit' },
  CLIENT:            { company: null,   operations: null,  notifications: 'edit', security: 'edit' },
};

export function getRoleAccess(role) {
  return ROLE_ACCESS[role] || ROLE_ACCESS.CLIENT;
}

export async function getAll(role) {
  const access = getRoleAccess(role);
  const allowedGroups = Object.entries(access).filter(([, v]) => v !== null).map(([k]) => k);
  const rows = await prisma.systemSetting.findMany({ where: { group: { in: allowedGroups } }, orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return DEFAULTS
    .filter((d) => access[d.group] !== null)
    .map((d) => ({
      key: d.key,
      value: map.has(d.key) ? map.get(d.key) : d.value,
      group: d.group,
      label: d.label,
      readonly: access[d.group] === 'view',
    }));
}

export async function getGroup(group, role) {
  const access = getRoleAccess(role);
  if (access[group] === null) return [];
  const rows = await prisma.systemSetting.findMany({ where: { group }, orderBy: { key: 'asc' } });
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return DEFAULTS.filter((d) => d.group === group).map((d) => ({
    key: d.key,
    value: map.has(d.key) ? map.get(d.key) : d.value,
    group: d.group,
    label: d.label,
    readonly: access[group] === 'view',
  }));
}

export async function updateMany(settings, role) {
  const access = getRoleAccess(role);
  const editable = settings.filter((s) => {
    const def = DEFAULTS.find((d) => d.key === s.key);
    return def && access[def.group] === 'edit';
  });
  if (!editable.length) return getAll(role);
  const ops = editable.map(({ key, value }) =>
    prisma.systemSetting.upsert({ where: { key }, update: { value }, create: { key, value, group: DEFAULTS.find((d) => d.key === key)?.group || 'general', label: DEFAULTS.find((d) => d.key === key)?.label || key } })
  );
  await prisma.$transaction(ops);
  return getAll(role);
}

export async function resetDefaults(role) {
  const access = getRoleAccess(role);
  const editableGroups = Object.entries(access).filter(([, v]) => v === 'edit').map(([k]) => k);
  if (!editableGroups.length) return getAll(role);
  await prisma.systemSetting.deleteMany({ where: { group: { in: editableGroups } } });
  const toSeed = DEFAULTS.filter((d) => editableGroups.includes(d.group));
  const ops = toSeed.map((d) =>
    prisma.systemSetting.create({ data: { key: d.key, value: d.value, group: d.group, label: d.label } })
  );
  if (ops.length) await prisma.$transaction(ops);
  return getAll(role);
}
