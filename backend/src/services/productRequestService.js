import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';
import { notifyActiveRoles, notifyActiveUser } from './notificationService.js';

function generateReference() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = uuidv4().slice(0, 4).toUpperCase();
  return `AF-${timestamp}-${random}`;
}

export async function create(data, user) {
  const reference = generateReference();
  const client = user?.role === 'CLIENT'
    ? await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, name: true, email: true, customer: { select: { id: true, name: true, email: true, phone: true, company: true, customerType: true } } },
    })
    : null;
  const linked = client?.customer;
  const requestData = {
    ...data,
    reference,
    ...(client ? {
      ownerUserId: client.id,
      customerId: linked?.id,
      contactName: linked?.name || client.name,
      email: linked?.email || client.email,
      phone: linked?.phone ?? data.phone,
      company: linked?.company || linked?.name || data.company,
      customerType: linked?.customerType || data.customerType,
    } : {}),
  };
  const select = {
      id: true,
      reference: true,
      company: true,
      contactName: true,
      email: true,
      produceType: true,
      quantity: true,
      unit: true,
      customerType: true,
      status: true,
      createdAt: true,
  };
  const request = await prisma.$transaction(async (tx) => {
      const created = await tx.productRequest.create({ data: requestData, select });
      await tx.requestActivity.create({ data: { productRequestId: created.id, action: 'REQUEST_SUBMITTED', ...(client && { actorId: client.id }) } });
      if (client) await notifyActiveUser(tx, { userId: client.id, notification: { title: 'Request received', message: `We received request ${created.reference}.`, type: 'REQUEST_RECEIVED', actionUrl: `/account/requests/${created.id}`, metadata: { requestId: created.id, reference: created.reference } } });
      await notifyActiveRoles(tx, { roles: ['SALES', 'ADMIN'], excludeUserId: client?.id, notification: { title: 'New product request', message: `Request ${created.reference} needs review.`, type: 'NEW_PRODUCT_REQUEST', actionUrl: '/dashboard/requests', metadata: { requestId: created.id, reference: created.reference } } });
      return created;
    });

  return { success: true, data: request };
}

export async function getAll({ cursor, limit = 20, status, produceType, search }) {
  const where = {};

  if (status) where.status = status;
  if (produceType) where.produceType = produceType;
  if (search) {
    where.OR = [
      { company: { contains: search, mode: 'insensitive' } },
      { contactName: { contains: search, mode: 'insensitive' } },
      { reference: { contains: search, mode: 'insensitive' } },
    ];
  }
  await assertScopedCursor(prisma.productRequest, cursor, where);

  const requests = await prisma.productRequest.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    select: {
      id: true,
      reference: true,
      company: true,
      contactName: true,
      email: true,
      produceType: true,
      quantity: true,
      unit: true,
      customerType: true,
      status: true,
      createdAt: true,
      assignedUser: { select: { id: true, name: true } },
    },
  });

  const hasMore = requests.length > limit;
  const items = hasMore ? requests.slice(0, -1) : requests;

  return {
    success: true,
    data: items,
    pagination: {
      nextCursor: hasMore ? items[items.length - 1].id : null,
      hasMore,
    },
  };
}

export async function getById(id) {
  const request = await prisma.productRequest.findUnique({
    where: { id },
    include: {
      assignedUser: { select: { id: true, name: true, email: true } },
      notes_records: { orderBy: { createdAt: 'desc' } },
      activities: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });

  if (!request) {
    return { success: false, error: 'Request not found' };
  }

  return { success: true, data: request };
}

export async function updateStatus(id, status, userId) {
  const request = await prisma.$transaction(async (tx) => {
    const previous = await tx.productRequest.findUniqueOrThrow({ where: { id }, select: { status: true } });
    const transition = await tx.productRequest.updateMany({ where: { id, status: previous.status, NOT: { status } }, data: { status } });
    const updated = await tx.productRequest.findUniqueOrThrow({
      where: { id },
      select: { id: true, reference: true, status: true, ownerUserId: true },
    });
    if (transition.count === 0) {
      const { ownerUserId: _ownerUserId, ...safe } = updated;
      return safe;
    }
    await tx.requestActivity.create({ data: { productRequestId: id, action: 'STATUS_CHANGED', details: { newStatus: status }, actorId: userId } });
    await tx.auditLog.create({ data: { userId, action: 'PRODUCT_REQUEST_STATUS_CHANGED', entityType: 'ProductRequest', entityId: id, details: { from: previous.status, to: status, reference: updated.reference } } });
    if (updated.ownerUserId) await notifyActiveUser(tx, { userId: updated.ownerUserId, notification: { title: 'Request status updated', message: `Request ${updated.reference} is now ${status.replaceAll('_', ' ').toLowerCase()}.`, type: 'REQUEST_STATUS_CHANGED', actionUrl: `/account/requests/${updated.id}`, metadata: { requestId: updated.id, reference: updated.reference, status } } });
    const { ownerUserId: _ownerUserId, ...safe } = updated;
    return safe;
  });

  return { success: true, data: request };
}

export async function addNote(requestId, content, authorId) {
  const note = await prisma.requestNote.create({
    data: {
      productRequestId: requestId,
      content,
      authorId,
    },
  });

  return { success: true, data: note };
}
