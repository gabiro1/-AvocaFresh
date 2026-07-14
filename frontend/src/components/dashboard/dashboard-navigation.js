import {
  BarChart3, Boxes, ClipboardCheck, FileText, LayoutDashboard,
  Recycle, Settings, Sprout, UsersRound, Handshake, UserCog, Shield,
} from 'lucide-react';

const roles = {
  staff: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER'],
  requests: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES'],
  customers: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'SALES'],
  batches: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL'],
  quality: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL'],
  supply: ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'IMPACT_MANAGER'],
  impact: ['ADMIN', 'EXECUTIVE', 'IMPACT_MANAGER'],
  partnerships: ['ADMIN', 'EXECUTIVE', 'SALES'],
};

export const DASHBOARD_NAVIGATION = [
  { label: 'Workspace', items: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, roles: roles.staff, end: true },
  ] },
  { label: 'Operations', items: [
    { to: '/dashboard/requests', label: 'Requests', icon: FileText, roles: roles.requests },
    { to: '/dashboard/customers', label: 'Customers', icon: UsersRound, roles: roles.customers },
    { to: '/dashboard/batches', label: 'Batches', icon: Boxes, roles: roles.batches },
    { to: '/dashboard/quality-control', label: 'Quality Control', icon: ClipboardCheck, roles: roles.quality },
  ] },
  { label: 'Supply Network', items: [
    { to: '/dashboard/farmers', label: 'Farmers', icon: Sprout, roles: roles.supply },
    { to: '/dashboard/waste-collections', label: 'Waste Collections', icon: Recycle, roles: roles.supply },
  ] },
  { label: 'Insights', items: [
    { to: '/dashboard/impact', label: 'Impact', executiveLabel: 'Reports', icon: BarChart3, roles: roles.impact },
    { to: '/dashboard/partnerships', label: 'Partnerships', icon: Handshake, roles: roles.partnerships },
  ] },
  { label: 'Administration', items: [
    { to: '/dashboard/users', label: 'Users', icon: UserCog, roles: ['ADMIN'] },
    { to: '/dashboard/roles', label: 'Roles', icon: Shield, roles: ['ADMIN'] },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings, roles: roles.staff },
  ] },
];

export function navigationForRole(role) {
  return DASHBOARD_NAVIGATION.map((group) => ({
    ...group,
    items: group.items
      .filter((item) => item.roles.includes(role))
      .map((item) => ({ ...item, label: role === 'EXECUTIVE' && item.executiveLabel ? item.executiveLabel : item.label })),
  })).filter((group) => group.items.length > 0);
}
