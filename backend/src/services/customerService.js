import prisma from '../config/prisma.js';
import { assertScopedCursor } from './cursorPagination.js';

export async function getAll({ cursor, limit = 20, search, customerType }) {
  const where = {};
  if (customerType) where.customerType = customerType;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { company: { contains: search, mode: 'insensitive' } },
    ];
  }
  await assertScopedCursor(prisma.customer, cursor, where);

  const customers = await prisma.customer.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  const hasMore = customers.length > limit;
  const items = hasMore ? customers.slice(0, -1) : customers;

  return {
    success: true,
    data: items,
    pagination: { nextCursor: hasMore ? items[items.length - 1].id : null, hasMore },
  };
}

export async function getById(id) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: { productRequests: { orderBy: { createdAt: 'desc' }, take: 10 } },
  });

  if (!customer) return { success: false, error: 'Customer not found' };
  return { success: true, data: customer };
}

export async function create(data) {
  const customer = await prisma.customer.create({ data });
  return { success: true, data: customer };
}
