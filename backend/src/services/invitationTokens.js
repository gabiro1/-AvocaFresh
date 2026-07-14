import crypto from 'node:crypto';

export function createInvitationToken() { return crypto.randomBytes(32).toString('hex'); }
export function hashInvitationToken(token) { return crypto.createHash('sha256').update(token, 'utf8').digest('hex'); }
export function tokenHashesEqual(left, right) {
  const a = Buffer.from(left || '', 'hex');
  const b = Buffer.from(right || '', 'hex');
  return a.length === 32 && b.length === 32 && crypto.timingSafeEqual(a, b);
}
export function invitationState(invitation, now = new Date()) {
  if (!invitation) return 'INVALID';
  if (invitation.revokedAt) return 'REVOKED';
  if (invitation.acceptedAt) return 'USED';
  if (invitation.expiresAt <= now) return 'EXPIRED';
  return 'VALID';
}
