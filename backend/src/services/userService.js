import argon2 from 'argon2';
import prisma from '../config/prisma.js';
import { AppError, NotFoundError } from '../errors/AppError.js';
import { assertScopedCursor, cursorArgs } from './cursorPagination.js';
import { createInvitationToken, hashInvitationToken, invitationState, tokenHashesEqual } from './invitationTokens.js';
import { withSerializableTransaction } from './serializableTransaction.js';

export const safeUserSelect = { id: true, email: true, name: true, roleName: true, accountStatus: true, createdAt: true, updatedAt: true };
const activeAdminWhere = { roleName: 'ADMIN', accountStatus: 'ACTIVE' };

export async function listUsers({ search, role, status, cursor, limit }) {
  const where = {
    ...(role ? { roleName: role } : {}), ...(status ? { accountStatus: status } : {}),
    ...(search ? { OR: [{ name: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] } : {}),
  };
  await assertScopedCursor(prisma.user, cursor, where);
  const rows = await prisma.user.findMany({ where, select: safeUserSelect, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1, ...cursorArgs(cursor) });
  const hasMore = rows.length > limit;
  const data = hasMore ? rows.slice(0, limit) : rows;
  return { data, pagination: { nextCursor: hasMore ? data.at(-1).id : null, hasMore } };
}

export async function getUser(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: safeUserSelect });
  if (!user) throw new NotFoundError('User not found');
  const recentAudit = await prisma.auditLog.findMany({ where: { entityType: 'User', entityId: id }, select: { id: true, action: true, createdAt: true, details: true, actor: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' }, take: 20 });
  return { ...user, recentAudit };
}

export async function inviteUser(input, actor, ipAddress) {
  const token = createInvitationToken();
  const tokenHash = hashInvitationToken(token);
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
  let result;
  try { result = await withSerializableTransaction(prisma, async (tx) => {
    const existing = await tx.user.findFirst({ where: { email: { equals: input.email, mode: 'insensitive' } } });
    if (existing && existing.accountStatus !== 'INVITED') throw new AppError('Email already belongs to an account', 409, 'EMAIL_CONFLICT');
    await tx.staffInvitation.updateMany({ where: { email: input.email, acceptedAt: null, revokedAt: null }, data: { revokedAt: new Date() } });
    const user = existing
      ? await tx.user.update({ where: { id: existing.id }, data: { name: input.name, roleName: input.role, password: null, accountStatus: 'INVITED' }, select: safeUserSelect })
      : await tx.user.create({ data: { ...input, password: null, accountStatus: 'INVITED', roleName: input.role }, select: safeUserSelect });
    const invitation = await tx.staffInvitation.create({ data: { ...input, roleName: input.role, tokenHash, expiresAt, invitedById: actor.id } });
    await tx.auditLog.create({ data: { userId: actor.id, action: 'USER_INVITED', entityType: 'User', entityId: user.id, ipAddress, details: { role: input.role, expiresAt } } });
    return { user, invitation, createdNewUser: !existing };
  }); } catch (error) {
    if (error?.code === 'P2002' || error?.code === 'P2034') throw new AppError('An invitation change is already in progress for this email', 409, 'INVITE_CONFLICT');
    throw error;
  }
  return { ...result, token };
}

export function compensationAccountAction(createdNewUser) { return createdNewUser ? 'DELETE' : 'KEEP_INVITED'; }

export async function compensateFailedInvitation({ invitation, user, createdNewUser }) {
  return withSerializableTransaction(prisma, async (tx) => {
    await tx.staffInvitation.updateMany({ where: { id: invitation.id, acceptedAt: null }, data: { revokedAt: new Date() } });
    await tx.auditLog.create({ data: { userId: invitation.invitedById, action: 'INVITATION_DELIVERY_FAILED', entityType: 'User', entityId: user.id } });
    const current = await tx.user.findUnique({ where: { id: user.id }, select: { id: true, accountStatus: true } });
    if (!current || current.accountStatus !== 'INVITED') return;
    if (compensationAccountAction(createdNewUser) === 'DELETE') {
      await tx.user.delete({ where: { id: user.id } });
    }
  });
}

export async function handleInvitationDeliveryFailure(invitationId, providerError) {
  return withSerializableTransaction(prisma, async (tx) => {
    const invitation = await tx.staffInvitation.findUnique({ where: { id: invitationId } });
    if (!invitation || invitation.acceptedAt || invitation.revokedAt) return false;
    await tx.staffInvitation.update({ where: { id: invitation.id }, data: { revokedAt: new Date() } });
    await tx.auditLog.create({ data: {
      userId: invitation.invitedById, action: 'INVITATION_DELIVERY_FAILED', entityType: 'StaffInvitation', entityId: invitation.id,
      details: { errorCode: providerError?.code || 'PROVIDER_ERROR', providerStatus: Number.isInteger(providerError?.status) ? providerError.status : null },
    } });
    return true;
  });
}

export async function assertAdminChangeAllowed(tx, target, actor, nextRole, nextStatus) {
  if (target.id === actor.id && (nextRole && nextRole !== 'ADMIN')) throw new AppError('You cannot demote your own account', 409, 'SELF_LOCKOUT');
  if (target.id === actor.id && nextStatus && nextStatus !== 'ACTIVE') throw new AppError('You cannot deactivate your own account', 409, 'SELF_LOCKOUT');
  if (target.roleName === 'ADMIN' && target.accountStatus === 'ACTIVE' && (nextRole && nextRole !== 'ADMIN' || nextStatus && nextStatus !== 'ACTIVE')) {
    if (await tx.user.count({ where: activeAdminWhere }) <= 1) throw new AppError('The last active administrator cannot be changed', 409, 'LAST_ACTIVE_ADMIN');
  }
}

export async function updateRole(id, role, actor, ipAddress) {
  return withSerializableTransaction(prisma, async (tx) => {
    const target = await tx.user.findUnique({ where: { id }, select: safeUserSelect });
    if (!target) throw new NotFoundError('User not found');
    if (target.roleName === 'CLIENT') throw new AppError('Client roles cannot be changed here', 409, 'CLIENT_ROLE_IMMUTABLE');
    await assertAdminChangeAllowed(tx, target, actor, role);
    const user = await tx.user.update({ where: { id }, data: { roleName: role }, select: safeUserSelect });
    if (target.accountStatus === 'INVITED') {
      await tx.staffInvitation.updateMany({ where: { email: target.email, acceptedAt: null, revokedAt: null }, data: { roleName: role } });
    }
    await tx.auditLog.create({ data: { userId: actor.id, action: 'USER_ROLE_CHANGED', entityType: 'User', entityId: id, ipAddress, details: { from: target.roleName, to: role } } });
    return user;
  });
}

export async function updateStatus(id, status, actor, ipAddress) {
  return withSerializableTransaction(prisma, async (tx) => {
    const target = await tx.user.findUnique({ where: { id }, select: safeUserSelect });
    if (!target) throw new NotFoundError('User not found');
    if (target.accountStatus === 'INVITED') throw new AppError('Invited accounts must accept or be reinvited', 409, 'INVITED_STATUS_IMMUTABLE');
    await assertAdminChangeAllowed(tx, target, actor, undefined, status);
    const user = await tx.user.update({ where: { id }, data: { accountStatus: status }, select: safeUserSelect });
    await tx.auditLog.create({ data: { userId: actor.id, action: 'USER_STATUS_CHANGED', entityType: 'User', entityId: id, ipAddress, details: { from: target.accountStatus, to: status } } });
    return user;
  });
}

export async function inspectInvitation(token) {
  const suppliedHash = hashInvitationToken(token);
  const invitation = await prisma.staffInvitation.findUnique({ where: { tokenHash: suppliedHash }, select: { id: true, email: true, name: true, roleName: true, tokenHash: true, expiresAt: true, acceptedAt: true, revokedAt: true } });
  if (!invitation || !tokenHashesEqual(suppliedHash, invitation.tokenHash)) throw new AppError('Invitation is invalid', 400, 'INVALID_INVITATION');
  const state = invitationState(invitation);
  if (state !== 'VALID') throw new AppError(`Invitation is ${state.toLowerCase()}`, 410, `INVITATION_${state}`);
  const { tokenHash: _tokenHash, acceptedAt: _acceptedAt, revokedAt: _revokedAt, ...safe } = invitation;
  return safe;
}

export async function acceptInvitation(token, password, ipAddress) {
  const info = await inspectInvitation(token);
  const passwordHash = await argon2.hash(password);
  return withSerializableTransaction(prisma, async (tx) => {
    const invitation = await tx.staffInvitation.findUnique({ where: { id: info.id } });
    if (invitationState(invitation) !== 'VALID') throw new AppError('Invitation is no longer valid', 409, 'INVITATION_USED');
    const acceptedAt = new Date();
    const claim = await tx.staffInvitation.updateMany({ where: { id: invitation.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: acceptedAt } }, data: { acceptedAt } });
    if (claim.count !== 1) throw new AppError('Invitation is no longer valid', 409, 'INVITATION_USED');
    const user = await tx.user.findFirst({ where: { email: { equals: invitation.email, mode: 'insensitive' }, accountStatus: 'INVITED' } });
    if (!user) throw new AppError('Invited account is unavailable', 409, 'INVITED_ACCOUNT_UNAVAILABLE');
    const updated = await tx.user.update({ where: { id: user.id }, data: { password: passwordHash, accountStatus: 'ACTIVE' }, select: safeUserSelect });
    await tx.auditLog.create({ data: { userId: user.id, action: 'STAFF_INVITATION_ACCEPTED', entityType: 'User', entityId: user.id, ipAddress } });
    return updated;
  });
}
