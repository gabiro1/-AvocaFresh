import { navigationForRole } from '../components/dashboard/dashboard-navigation.js';

const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}';
const partnershipDetail = new RegExp(`^/dashboard/partnerships/${uuid}$`, 'i');
const universal = new Set(['/dashboard', '/dashboard/profile', '/dashboard/notifications']);

export function isSafeDashboardActionUrl(value, role) {
  if (typeof value !== 'string' || value.includes('\\') || value.includes('?') || value.includes('#') || value.includes('%')) return false;
  if (!value.startsWith('/') || value.length > 200 || value.slice(1).split('/').some((part) => part === '.' || part === '..' || part === '')) return false;
  if (universal.has(value)) return true;
  const roles = role ? [role] : ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER'];
  const allowed = new Set(roles.flatMap((currentRole) => navigationForRole(currentRole).flatMap((group) => group.items.map((item) => item.to))));
  if (allowed.has(value)) return true;
  return allowed.has('/dashboard/partnerships') && partnershipDetail.test(value);
}

export function safeDashboardActionUrl(value, role) { return isSafeDashboardActionUrl(value, role) ? value : '/dashboard/notifications'; }
