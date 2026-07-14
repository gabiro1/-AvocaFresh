import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';

export async function getAll({ cursor, limit = 20, province, cooperativeId, supplyStatus, search }) {
  const where = {};
  if (province) where.province = province;
  if (cooperativeId) where.cooperativeId = cooperativeId;
  if (supplyStatus) where.supplyStatus = supplyStatus;
  if (search) where.OR = [{ name: { contains: search, mode: 'insensitive' } }, { farmerId: { contains: search, mode: 'insensitive' } }, { district: { contains: search, mode: 'insensitive' } }];
  await assertScopedCursor(prisma.farmer, cursor, where);

  const farmers = await prisma.farmer.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  const hasMore = farmers.length > limit;
  const items = hasMore ? farmers.slice(0, -1) : farmers;

  return {
    success: true,
    data: items,
    pagination: { nextCursor: hasMore ? items[items.length - 1].id : null, hasMore },
  };
}

export async function getById(id) {
  const farmer = await prisma.farmer.findUnique({ where: { id } });
  if (!farmer) return { success: false, error: 'Farmer not found' };
  return { success: true, data: farmer };
}

export async function create(data) {
  const farmerId = `FRM-${Date.now().toString(36).toUpperCase()}`;
  const farmer = await prisma.farmer.create({
    data: { ...data, farmerId },
  });
  return { success: true, data: farmer };
}
