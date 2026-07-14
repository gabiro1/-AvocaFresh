import prisma from '../config/prisma.js';
import { ValidationError } from '../errors/AppError.js';

export const notificationProjection = { id: true, title: true, message: true, type: true, isRead: true, readAt: true, actionUrl: true, createdAt: true };

export async function notifyActiveRoles(tx, { roles, excludeUserId, notification }) {
  const users = await tx.user.findMany({
    where: { roleName: { in: [...new Set(roles)] }, accountStatus: 'ACTIVE', ...(excludeUserId && { id: { not: excludeUserId } }) },
    select: { id: true },
  });
  if (!users.length) return 0;
  const result = await tx.notification.createMany({ data: users.map(({ id }) => ({ userId: id, ...notification })) });
  return result.count;
}

export async function notifyActiveUser(tx, { userId, notification }) {
  const active = await tx.user.findFirst({ where: { id: userId, accountStatus: 'ACTIVE' }, select: { id: true } });
  if (!active) return false;
  await tx.notification.create({ data: { userId: active.id, ...notification } });
  return true;
}

export async function getNotifications(userId, { cursor, limit, unreadOnly }) {
  if (cursor && !await prisma.notification.findFirst({ where: { id: cursor, userId }, select: { id: true } })) throw new ValidationError('Invalid notification cursor');
  const rows = await prisma.notification.findMany({ where: { userId, ...(unreadOnly && { isRead: false }) }, take: limit + 1, ...(cursor && { cursor: { id: cursor }, skip: 1 }), orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: notificationProjection });
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, pagination: { hasMore, nextCursor: hasMore ? items.at(-1).id : null } };
}

export async function getUnreadCount(userId) { return prisma.notification.count({ where: { userId, isRead: false } }); }
export async function markNotificationRead(userId, id) { return (await prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true, readAt: new Date() } })).count > 0; }
export async function markAllNotificationsRead(userId) { return (await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true, readAt: new Date() } })).count; }
