import prisma from './prisma.js';

export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: 'dashboard:view',
  REQUEST_READ: 'request:read',
  REQUEST_UPDATE: 'request:update',
  REQUEST_NOTE_CREATE: 'request:note:create',
  CUSTOMER_READ: 'customer:read',
  CUSTOMER_CREATE: 'customer:create',
  BATCH_READ: 'batch:read',
  BATCH_CREATE: 'batch:create',
  BATCH_UPDATE: 'batch:update',
  QUALITY_TEST_CREATE: 'quality-test:create',
  FARMER_READ: 'farmer:read',
  FARMER_CREATE: 'farmer:create',
  WASTE_COLLECTION_READ: 'waste-collection:read',
  WASTE_COLLECTION_CREATE: 'waste-collection:create',
  IMPACT_READ: 'impact:read',
  IMPACT_CREATE: 'impact:create',
  PARTNERSHIP_READ: 'partnership:read',
  PARTNERSHIP_UPDATE: 'partnership:update',
  ACCOUNT_READ: 'account:read',
  ACCOUNT_UPDATE: 'account:update',
  USER_MANAGE: 'user:manage',
  ROLE_MANAGE: 'role:manage',
  SETTINGS_MANAGE: 'settings:manage',
});

let roleCache = new Map();
let cacheExpiry = 0;
const CACHE_TTL = 30_000;

async function loadRolePermissions() {
  const now = Date.now();
  if (now < cacheExpiry && roleCache.size > 0) return roleCache;

  try {
    const roles = await prisma.role.findMany({ select: { name: true, permissions: true } });
    roleCache = new Map(roles.map((r) => [r.name, r.permissions]));
    cacheExpiry = now + CACHE_TTL;
  } catch {
    if (roleCache.size === 0) {
      const P = PERMISSIONS;
      const fallback = {
        ADMIN: Object.values(P),
        EXECUTIVE: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.CUSTOMER_READ, P.BATCH_READ, P.FARMER_READ, P.WASTE_COLLECTION_READ, P.IMPACT_READ, P.PARTNERSHIP_READ, P.SETTINGS_MANAGE],
        OPERATIONS: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.REQUEST_UPDATE, P.REQUEST_NOTE_CREATE, P.CUSTOMER_READ, P.BATCH_READ, P.BATCH_CREATE, P.BATCH_UPDATE, P.FARMER_READ, P.FARMER_CREATE, P.WASTE_COLLECTION_READ, P.WASTE_COLLECTION_CREATE],
        QUALITY_CONTROL: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.BATCH_READ, P.QUALITY_TEST_CREATE],
        SALES: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.REQUEST_UPDATE, P.REQUEST_NOTE_CREATE, P.CUSTOMER_READ, P.CUSTOMER_CREATE, P.PARTNERSHIP_READ, P.PARTNERSHIP_UPDATE],
        IMPACT_MANAGER: [P.DASHBOARD_VIEW, P.FARMER_READ, P.WASTE_COLLECTION_READ, P.IMPACT_READ, P.IMPACT_CREATE],
        CLIENT: [P.ACCOUNT_READ, P.ACCOUNT_UPDATE],
      };
      roleCache = new Map(Object.entries(fallback));
    }
  }

  return roleCache;
}

export async function hasPermissions(role, permissions) {
  const roleMap = await loadRolePermissions();
  const granted = roleMap.get(role) || [];
  return permissions.every((permission) => granted.includes(permission));
}

export async function getRolePermissions(role) {
  const roleMap = await loadRolePermissions();
  return roleMap.get(role) || [];
}

export function invalidateRoleCache() {
  cacheExpiry = 0;
  roleCache = new Map();
}
