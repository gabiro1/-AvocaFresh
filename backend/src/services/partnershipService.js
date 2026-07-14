import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';
import { notifyActiveRoles } from './notificationService.js';

export const partnershipListProjection = { id: true, company: true, contactName: true, email: true, partnershipType: true, status: true, createdAt: true };
export const partnershipDetailProjection = { ...partnershipListProjection, phone: true, message: true, updatedAt: true };

export async function create(data) {
  const inquiry = await prisma.$transaction(async (tx) => {
    const created = await tx.partnershipInquiry.create({ data, select: partnershipDetailProjection });
    await notifyActiveRoles(tx, { roles: ['SALES', 'ADMIN'], notification: { title: 'New partnership inquiry', message: `${created.company} submitted a partnership inquiry.`, type: 'NEW_PARTNERSHIP_INQUIRY', actionUrl: `/dashboard/partnerships/${created.id}`, metadata: { partnershipId: created.id, partnershipType: created.partnershipType } } });
    return created;
  });
  return { success: true, data: inquiry };
}
export async function getAll({ cursor, limit = 20, status, partnershipType, search }) {
  const where = {};
  if (status) where.status = status;
  if (partnershipType) where.partnershipType = partnershipType;
  if (search) where.OR = [{ company: { contains: search, mode: 'insensitive' } }, { contactName: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }];
  await assertScopedCursor(prisma.partnershipInquiry, cursor, where);
  const rows = await prisma.partnershipInquiry.findMany({ where, take: limit + 1, cursor: cursor ? { id: cursor } : undefined, skip: cursor ? 1 : undefined, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: partnershipListProjection });
  const hasMore = rows.length > limit; const items = hasMore ? rows.slice(0, limit) : rows;
  return { success: true, data: items, pagination: { nextCursor: hasMore ? items.at(-1).id : null, hasMore } };
}
export async function getById(id) {
  const row = await prisma.partnershipInquiry.findUnique({ where: { id }, select: partnershipDetailProjection });
  return row ? { success: true, data: row } : { success: false, error: 'Partnership inquiry not found' };
}
export async function updateStatus(id, status, actorId) {
  const updated = await prisma.$transaction(async (tx) => {
    const previous = await tx.partnershipInquiry.findUniqueOrThrow({ where: { id }, select: { status: true } });
    const row = await tx.partnershipInquiry.update({ where: { id }, data: { status }, select: partnershipListProjection });
    await tx.auditLog.create({ data: { userId: actorId, action: 'PARTNERSHIP_STATUS_CHANGED', entityType: 'PartnershipInquiry', entityId: id, details: { from: previous.status, to: status, partnershipType: row.partnershipType } } });
    return row;
  });
  return { success: true, data: updated };
}
