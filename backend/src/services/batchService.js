import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';
import { notifyActiveRoles } from './notificationService.js';

export async function getAll({ cursor, limit = 20, status, produceType, search }) {
  const where = {};
  if (status) where.status = status;
  if (produceType) where.produceType = produceType;
  if (search) where.batchNumber = { contains: search, mode: 'insensitive' };
  await assertScopedCursor(prisma.productionBatch, cursor, where);

  const batches = await prisma.productionBatch.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: { _count: { select: { qualityTests: true } } },
  });

  const hasMore = batches.length > limit;
  const items = hasMore ? batches.slice(0, -1) : batches;

  return {
    success: true,
    data: items,
    pagination: { nextCursor: hasMore ? items[items.length - 1].id : null, hasMore },
  };
}

export async function getQualityTests({ cursor, limit = 20, result, search }) {
  const where = {};
  if (result) where.result = result;
  if (search) where.OR = [
    { testerName: { contains: search, mode: 'insensitive' } },
    { batch: { batchNumber: { contains: search, mode: 'insensitive' } } },
  ];
  await assertScopedCursor(prisma.qualityControlTest, cursor, where);
  const rows = await prisma.qualityControlTest.findMany({
    where, take: limit + 1, cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined, orderBy: [{ testDate: 'desc' }, { id: 'desc' }],
    select: { id: true, testDate: true, result: true, testerName: true, weightKg: true, blemishCount: true, ripenessLevel: true, batch: { select: { batchNumber: true, produceType: true } } },
  });
  const hasMore = rows.length > limit; const items = hasMore ? rows.slice(0, limit) : rows;
  return { success: true, data: items, pagination: { nextCursor: hasMore ? items.at(-1).id : null, hasMore } };
}

export async function getById(id) {
  const batch = await prisma.productionBatch.findUnique({
    where: { id },
    include: { qualityTests: { orderBy: { testDate: 'desc' } } },
  });

  if (!batch) return { success: false, error: 'Batch not found' };
  return { success: true, data: batch };
}

export async function create(data, actorId) {
  const batchNumber = `BATCH-${Date.now().toString(36).toUpperCase()}`;
  const batch = await prisma.$transaction(async (tx) => {
    const created = await tx.productionBatch.create({ data: { ...data, batchNumber } });
    await tx.auditLog.create({ data: { userId: actorId, action: 'BATCH_CREATED', entityType: 'ProductionBatch', entityId: created.id, details: { batchNumber: created.batchNumber, status: created.status, produceType: created.produceType } } });
    return created;
  });
  return { success: true, data: batch };
}

export async function update(id, data, actorId) {
  const batch = await prisma.$transaction(async (tx) => {
    const previous = await tx.productionBatch.findUniqueOrThrow({ where: { id }, select: { status: true, batchNumber: true } });
    const updated = await tx.productionBatch.update({ where: { id }, data });
    await tx.auditLog.create({ data: { userId: actorId, action: 'BATCH_UPDATED', entityType: 'ProductionBatch', entityId: id, details: { batchNumber: previous.batchNumber, fromStatus: previous.status, toStatus: updated.status, changedFields: Object.keys(data).sort() } } });
    return updated;
  });
  return { success: true, data: batch };
}

export async function addQualityTest(batchId, data, actorId) {
  const test = await prisma.$transaction(async (tx) => {
    const batch = await tx.productionBatch.findUniqueOrThrow({ where: { id: batchId }, select: { batchNumber: true } });
    const created = await tx.qualityControlTest.create({ data: { ...data, batchId } });
    await tx.auditLog.create({ data: { userId: actorId, action: 'QUALITY_CONTROL_RECORDED', entityType: 'QualityControlTest', entityId: created.id, details: { batchId, batchNumber: batch.batchNumber, result: created.result } } });
    if (['FAIL', 'CONDITIONAL'].includes(created.result)) await notifyActiveRoles(tx, { roles: ['OPERATIONS', 'ADMIN', 'QUALITY_CONTROL'], excludeUserId: actorId, notification: { title: `Quality result: ${created.result.toLowerCase()}`, message: `Batch ${batch.batchNumber} requires attention.`, type: 'QC_ATTENTION_REQUIRED', actionUrl: '/dashboard/quality-control', metadata: { batchId, batchNumber: batch.batchNumber, result: created.result } } });
    return created;
  });
  return { success: true, data: test };
}
