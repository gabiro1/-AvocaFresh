import prisma from '../config/prisma.js';
import { clientTypeToCustomerType, effectiveClientTypeForProfileUpdate } from './clientClassification.js';
import { ValidationError } from '../errors/AppError.js';
import argon2 from 'argon2';
export { getNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead } from './notificationService.js';

const profileSelect = {
  id: true, name: true, email: true, role: true,
  clientProfile: { select: { clientType: true, province: true, district: true, sector: true, produceTypes: true, estimatedVolume: true, memberCount: true } },
  customer: { select: { phone: true, company: true, country: true, customerType: true } },
};

export function ownedRequestWhere(userId, filters = {}) {
  const where = { ownerUserId: userId };
  if (filters.status) where.status = filters.status;
  if (filters.produceType) where.produceType = filters.produceType;
  if (filters.search) where.OR = [
    { reference: { contains: filters.search, mode: 'insensitive' } },
    { company: { contains: filters.search, mode: 'insensitive' } },
  ];
  if (filters.from || filters.to) {
    const toExclusive = filters.to ? new Date(filters.to.getTime() + 86_400_000) : undefined;
    where.createdAt = { ...(filters.from && { gte: filters.from }), ...(toExclusive && { lt: toExclusive }) };
  }
  return where;
}

export async function getProfile(userId) {
  return prisma.user.findUnique({ where: { id: userId }, select: profileSelect });
}

const selfProfileSelect = {
  id: true, name: true, email: true, roleName: true, accountStatus: true, createdAt: true,
  customer: { select: { phone: true } },
};

export async function getSelfProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: selfProfileSelect });
  return { ...user, role: user.roleName };
}

export async function updateSelfProfile(userId, data) {
  const { phone, ...userData } = data;
  const updated = await prisma.$transaction(async (tx) => {
    if (Object.keys(userData).length) await tx.user.update({ where: { id: userId }, data: userData });
    if (phone !== undefined) {
      const existing = await tx.customer.findUnique({ where: { userId }, select: { customerType: true } });
      if (existing) {
        await tx.customer.update({ where: { userId }, data: { phone } });
      } else {
        await tx.customer.create({ data: { userId, name: data.name || '', email: '', phone, customerType: 'WHOLESALE' } });
      }
    }
    return tx.user.findUnique({ where: { id: userId }, select: selfProfileSelect });
  });
  return { ...updated, role: updated.roleName };
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, password: true } });
  if (!user) throw new ValidationError('User not found');
  if (!user.password) throw new ValidationError('Account uses social login — password change not available');
  const valid = await argon2.verify(user.password, currentPassword);
  if (!valid) throw new ValidationError('Current password is incorrect');
  const hashed = await argon2.hash(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  return { message: 'Password changed successfully' };
}

export function validateMergedClientProfile(value) {
  const operational = ['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS'];
  if (value.clientType !== 'FARMER' && !value.organizationName) throw new ValidationError('Organization name is required');
  if (operational.includes(value.clientType)) {
    if (!value.province || !value.district) throw new ValidationError('Province and district are required');
    if (!value.produceTypes?.length) throw new ValidationError('At least one produce type is required');
  }
  if (value.clientType === 'COOPERATIVE' && !value.memberCount) throw new ValidationError('Member count is required for cooperatives');
  if (value.clientType !== 'FARMER' && value.sector) throw new ValidationError('Sector is only valid for farmers');
  if (value.clientType !== 'COOPERATIVE' && value.memberCount) throw new ValidationError('Member count is only valid for cooperatives');
  if (!operational.includes(value.clientType) && (value.province || value.district || value.produceTypes?.length || value.estimatedVolume != null)) throw new ValidationError('Operational fields are not valid for this client type');
  return value;
}

export async function updateProfile(userId, data) {
  const userData = {};
  const customerData = {};
  const clientData = {};
  if (data.name !== undefined) { userData.name = data.name; customerData.name = data.name; }
  for (const key of ['phone', 'country']) if (data[key] !== undefined) customerData[key] = data[key];
  if (data.organizationName !== undefined) customerData.company = data.organizationName;
  if (data.clientType !== undefined) customerData.customerType = clientTypeToCustomerType(data.clientType);
  for (const key of ['clientType', 'province', 'district', 'sector', 'produceTypes', 'estimatedVolume', 'memberCount']) if (data[key] !== undefined) clientData[key] = data[key];
  return prisma.$transaction(async (tx) => {
    const current = await tx.user.findUnique({ where: { id: userId }, select: { name: true, email: true, customer: { select: { company: true } }, clientProfile: { select: { clientType: true, province: true, district: true, sector: true, produceTypes: true, estimatedVolume: true, memberCount: true } } } });
    validateMergedClientProfile({ organizationName: current.customer?.company ?? null, ...(current.clientProfile || {}), ...data });
    if (Object.keys(userData).length) await tx.user.update({ where: { id: userId }, data: userData });
    const effectiveClientType = effectiveClientTypeForProfileUpdate(data, current);
    await tx.customer.upsert({ where: { userId }, update: customerData, create: { userId, name: data.name || current.name, email: data.email || current.email, phone: data.phone ?? null, company: data.organizationName ?? null, country: data.country ?? null, customerType: clientTypeToCustomerType(effectiveClientType) } });
    await tx.clientProfile.upsert({ where: { userId }, update: clientData, create: { userId, clientType: effectiveClientType, ...clientData } });
    return tx.user.findUnique({ where: { id: userId }, select: profileSelect });
  });
}

export const clientRequestListSelect = { id: true, reference: true, company: true, produceType: true, quantity: true, unit: true, customerType: true, status: true, deliveryDate: true, packagingPreference: true, purpose: true, followUpDate: true, createdAt: true, updatedAt: true };
export const clientRequestDetailSelect = {
  ...clientRequestListSelect,
  contactName: true,
  email: true,
  phone: true,
  // This is the client's submission message, unlike private RequestNote rows.
  notes: true,
  activities: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: { id: true, action: true, details: true, createdAt: true } },
};

export async function getRequests(userId, { cursor, limit, ...filters }) {
  if (cursor && !await prisma.productRequest.findFirst({ where: { id: cursor, ...ownedRequestWhere(userId, filters) }, select: { id: true } })) throw new ValidationError('Invalid request cursor');
  const rows = await prisma.productRequest.findMany({ where: ownedRequestWhere(userId, filters), take: limit + 1, ...(cursor && { cursor: { id: cursor }, skip: 1 }), orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: clientRequestListSelect });
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, pagination: { hasMore, nextCursor: hasMore ? items.at(-1).id : null } };
}

const visibleActions = new Set(['REQUEST_SUBMITTED', 'STATUS_CHANGED']);
export function clientTimeline(activities) {
  return activities.filter((event) => visibleActions.has(event.action)).map((event) => ({
    id: event.id, action: event.action, createdAt: event.createdAt,
    ...(event.action === 'STATUS_CHANGED' && event.details?.newStatus ? { details: { newStatus: event.details.newStatus } } : {}),
  }));
}

export async function getRequest(userId, id) {
  const row = await prisma.productRequest.findFirst({
    where: { id, ownerUserId: userId },
    select: clientRequestDetailSelect,
  });
  if (!row) return null;
  const { activities, ...request } = row;
  return { ...request, timeline: clientTimeline(activities) };
}

export async function getOverview(userId) {
  const owned = { ownerUserId: userId };
  const [total, active, fulfilled, unreadNotifications, recentRequests] = await prisma.$transaction([
    prisma.productRequest.count({ where: owned }),
    prisma.productRequest.count({ where: { ...owned, status: { notIn: ['FULFILLED', 'REJECTED'] } } }),
    prisma.productRequest.count({ where: { ...owned, status: 'FULFILLED' } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
    prisma.productRequest.findMany({ where: owned, take: 5, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: clientRequestListSelect }),
  ]);
  return { counts: { total, active, fulfilled, unreadNotifications }, recentRequests };
}
