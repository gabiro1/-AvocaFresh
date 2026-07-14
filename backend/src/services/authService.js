import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import prisma from '../config/prisma.js';
import { jwtConfig } from '../config/index.js';
import { clientTypeToCustomerType } from './clientClassification.js';

const safeUserSelect = {
  id: true, email: true, name: true, roleName: true, accountStatus: true,
  clientProfile: { select: { clientType: true, province: true, district: true, sector: true, produceTypes: true, estimatedVolume: true, memberCount: true } },
  customer: { select: { name: true, email: true, phone: true, company: true, country: true, customerType: true } },
};

export async function register({ name, email, password, role, clientType, organizationName, phone, country, province, district, sector, produceTypes, estimatedVolume, memberCount }) {
  const existing = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
  if (existing) {
    return { success: false, code: 'EMAIL_CONFLICT', error: 'Email already registered' };
  }

  const hashedPassword = await argon2.hash(password);

  const isClient = role === 'CLIENT';

  let user;
  try {
    user = await prisma.$transaction(async (tx) => tx.user.create({
      data: {
        name, email, password: hashedPassword, roleName: role, accountStatus: 'ACTIVE',
        ...(isClient ? {
          clientProfile: { create: { clientType, province: province || null, district: district || null, sector: sector || null, produceTypes, estimatedVolume: estimatedVolume ?? null, memberCount: memberCount ?? null } },
          customer: { create: { name, email, phone, company: organizationName || null, country, customerType: clientTypeToCustomerType(clientType) } },
        } : {}),
      },
      select: safeUserSelect,
    }));
  } catch (error) {
    if (error.code === 'P2002') {
      return { success: false, code: 'EMAIL_CONFLICT', error: 'Email already registered' };
    }
    throw error;
  }

  const token = jwt.sign({ userId: user.id, role: user.roleName }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });

  return {
    success: true,
    token, user: { ...user, role: user.roleName },
  };
}

export async function login(email, password) {
  const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });

  if (!user) {
    return { success: false, error: 'Invalid credentials' };
  }

  if (user.accountStatus !== 'ACTIVE') {
    return { success: false, error: 'Account is inactive' };
  }

  if (!user.password) return { success: false, error: 'Account is inactive' };
  const valid = await argon2.verify(user.password, password);
  if (!valid) {
    return { success: false, error: 'Invalid credentials' };
  }

  const token = jwt.sign({ userId: user.id, role: user.roleName }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });

  return {
    success: true,
    token,
    user: { ...await prisma.user.findUnique({ where: { id: user.id }, select: safeUserSelect }), role: user.roleName },
  };
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    return { success: false, error: 'User not found' };
  }

  return { success: true, data: { ...user, role: user.roleName } };
}
