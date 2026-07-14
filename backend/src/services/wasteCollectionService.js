import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';

export async function getAll({ cursor, limit = 20, processingStatus, search }) {
  const where = {};
  if (processingStatus) where.processingStatus = processingStatus;
  if (search) where.OR = [{ reference: { contains: search, mode: 'insensitive' } }, { farmer: { name: { contains: search, mode: 'insensitive' } } }];
  await assertScopedCursor(prisma.wasteCollection, cursor, where);
  const collections = await prisma.wasteCollection.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: { farmer: { select: { name: true } }, cooperative: { select: { name: true } } },
  });

  const hasMore = collections.length > limit;
  const items = hasMore ? collections.slice(0, -1) : collections;

  return {
    success: true,
    data: items,
    pagination: { nextCursor: hasMore ? items[items.length - 1].id : null, hasMore },
  };
}

export async function create(data) {
  const reference = `WC-${uuidv4().slice(0, 8).toUpperCase()}`;
  const collection = await prisma.wasteCollection.create({
    data: { ...data, reference },
  });
  return { success: true, data: collection };
}
