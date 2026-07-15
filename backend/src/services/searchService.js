import prisma from '../config/prisma.js';
import { getRolePermissions, PERMISSIONS } from '../config/permissions.js';

const TAKE = 5;

export function searchAccessForPermissions(permissions) {
  const p = permissions;
  return {
    people: p.includes(PERMISSIONS.USER_MANAGE),
    requests: p.includes(PERMISSIONS.REQUEST_READ),
    batches: p.includes(PERMISSIONS.BATCH_READ),
    farmers: p.includes(PERMISSIONS.FARMER_READ),
    customers: p.includes(PERMISSIONS.CUSTOMER_READ),
    partnerships: p.includes(PERMISSIONS.PARTNERSHIP_READ),
  };
}

export async function globalSearch(query, userRole) {
  const q = query.trim();
  if (!q) return { people: [], requests: [], batches: [], farmers: [], customers: [], partnerships: [] };

  const like = { contains: q, mode: 'insensitive' };
  const perms = await getRolePermissions(userRole);
  const access = searchAccessForPermissions(perms);

  const results = { people: [], requests: [], batches: [], farmers: [], customers: [], partnerships: [] };

  const queries = [];

  if (access.people) {
    queries.push(
      prisma.user.findMany({
        where: {
          OR: [
            { name: like },
            { email: like },
          ],
        },
        select: { id: true, name: true, email: true, roleName: true, accountStatus: true },
        take: TAKE,
      }).then((rows) => { results.people = rows; })
    );
  }

  if (access.requests) {
    queries.push(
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
      }).then((rows) => { results.requests = rows; })
    );
  }

  if (access.batches) {
    queries.push(
      prisma.productionBatch.findMany({
        where: {
          OR: [
            { batchNumber: like },
            { notes: like },
          ],
        },
        select: { id: true, batchNumber: true, status: true, produceType: true, quantity: true, unit: true, productionDate: true },
        take: TAKE,
      }).then((rows) => { results.batches = rows; })
    );
  }

  if (access.farmers) {
    queries.push(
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
      }).then((rows) => { results.farmers = rows; })
    );
  }

  if (access.customers) {
    queries.push(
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
      }).then((rows) => { results.customers = rows; })
    );
  }

  if (access.partnerships) {
    queries.push(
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
      }).then((rows) => { results.partnerships = rows; })
    );
  }

  if (queries.length > 0) {
    await Promise.all(queries);
  }

  return results;
}
