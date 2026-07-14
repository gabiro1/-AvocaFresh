import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';

export async function getPublic() {
  const records = await prisma.impactRecord.findMany({
    where: { isPublished: true },
    orderBy: [{ year: 'desc' }, { category: 'asc' }],
  });
  return { success: true, data: records };
}

export async function getAll({ cursor, limit = 20, category, year, published, search }) {
  const where = {};
  if (category) where.category = category;
  if (year) where.year = year;
  if (published !== undefined) where.isPublished = published;
  if (search) where.OR = [{ title: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }];
  await assertScopedCursor(prisma.impactRecord, cursor, where);

  const records = await prisma.impactRecord.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  const hasMore = records.length > limit;
  const items = hasMore ? records.slice(0, -1) : records;

  return {
    success: true,
    data: items,
    pagination: { nextCursor: hasMore ? items[items.length - 1].id : null, hasMore },
  };
}

export async function create(data, actorId) {
  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.impactRecord.create({ data });
    await tx.auditLog.create({ data: { userId: actorId, action: 'IMPACT_RECORD_CREATED', entityType: 'ImpactRecord', entityId: created.id, details: { category: created.category, year: created.year, isPublished: created.isPublished } } });
    return created;
  });
  return { success: true, data: record };
}
