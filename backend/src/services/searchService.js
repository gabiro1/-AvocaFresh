import prisma from '../config/prisma.js';

const TAKE = 5;

export async function globalSearch(query, userRole) {
  const q = query.trim();
  if (!q) return { people: [], requests: [], batches: [], farmers: [], customers: [], partnerships: [] };

  const like = { contains: q, mode: 'insensitive' };

  const [users, productRequests, batches, farmers, customers, partnerships] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          { name: like },
          { email: like },
        ],
      },
      select: { id: true, name: true, email: true, roleName: true, accountStatus: true },
      take: TAKE,
    }),
    prisma.productRequest.findMany({
      where: {
        OR: [
          { reference: like },
          { company: like },
          { contactName: like },
          { email: like },
        ],
      },
      select: { id: true, reference: true, company: true, contactName: true, status: true, produceType: true, quantity: true, unit: true },
      take: TAKE,
    }),
    prisma.productionBatch.findMany({
      where: {
        OR: [
          { batchNumber: like },
          { notes: like },
        ],
      },
      select: { id: true, batchNumber: true, status: true, produceType: true, quantity: true, unit: true, productionDate: true },
      take: TAKE,
    }),
    prisma.farmer.findMany({
      where: {
        OR: [
          { name: like },
          { farmerId: like },
          { email: like },
          { province: like },
          { district: like },
        ],
      },
      select: { id: true, name: true, farmerId: true, province: true, district: true, supplyStatus: true },
      take: TAKE,
    }),
    prisma.customer.findMany({
      where: {
        OR: [
          { name: like },
          { email: like },
          { company: like },
        ],
      },
      select: { id: true, name: true, email: true, company: true, customerType: true, country: true },
      take: TAKE,
    }),
    prisma.partnershipInquiry.findMany({
      where: {
        OR: [
          { company: like },
          { contactName: like },
          { email: like },
        ],
      },
      select: { id: true, company: true, contactName: true, partnershipType: true, status: true },
      take: TAKE,
    }),
  ]);

  return { people: users, requests: productRequests, batches, farmers, customers, partnerships };
}
