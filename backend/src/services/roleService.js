import prisma from '../config/prisma.js';
import { AppError, NotFoundError } from '../errors/AppError.js';
import { invalidateRoleCache } from '../config/permissions.js';

export async function listRoles() {
  return prisma.role.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
}

export async function getRole(id) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new NotFoundError('Role not found');
  const userCount = await prisma.user.count({ where: { roleName: role.name } });
  return { ...role, userCount };
}

export async function createRole({ name, label, description, permissions, sortOrder }) {
  const existing = await prisma.role.findUnique({ where: { name: name.toUpperCase() } });
  if (existing) throw new AppError('Role name already exists', 409, 'ROLE_CONFLICT');
  const role = await prisma.role.create({
    data: { name: name.toUpperCase(), label, description, permissions: permissions || [], sortOrder: sortOrder || 0 },
  });
  invalidateRoleCache();
  return role;
}

export async function updateRole(id, { label, description, permissions, sortOrder }) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new NotFoundError('Role not found');
  const updated = await prisma.role.update({
    where: { id },
    data: {
      ...(label !== undefined && { label }),
      ...(description !== undefined && { description }),
      ...(permissions !== undefined && { permissions }),
      ...(sortOrder !== undefined && { sortOrder }),
    },
  });
  invalidateRoleCache();
  return updated;
}

export async function deleteRole(id) {
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) throw new NotFoundError('Role not found');
  if (role.isSystem) throw new AppError('System roles cannot be deleted', 409, 'SYSTEM_ROLE');
  const userCount = await prisma.user.count({ where: { roleName: role.name } });
  if (userCount > 0) throw new AppError(`Cannot delete role with ${userCount} assigned user(s)`, 409, 'ROLE_IN_USE');
  await prisma.role.delete({ where: { id } });
  invalidateRoleCache();
  return { success: true };
}
