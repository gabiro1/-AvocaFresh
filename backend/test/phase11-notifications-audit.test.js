import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { notifyActiveRoles, notifyActiveUser } from '../src/services/notificationService.js';
import { notificationListQuerySchema } from '../src/validations/accountSchemas.js';
import { isSafeDashboardActionUrl } from '../../frontend/src/lib/dashboardRoutes.js';

test('role notification helper targets unique active roles and excludes the actor', async () => {
  const calls = {};
  const tx = {
    user: { findMany: async (args) => { calls.where = args.where; return [{ id: 'sales' }, { id: 'admin' }]; } },
    notification: { createMany: async (args) => { calls.data = args.data; return { count: args.data.length }; } },
  };
  const count = await notifyActiveRoles(tx, { roles: ['SALES', 'ADMIN', 'SALES'], excludeUserId: 'actor', notification: { title: 'New request', message: 'AF-1 needs review.', type: 'NEW_PRODUCT_REQUEST' } });
  assert.equal(count, 2);
  assert.deepEqual(calls.where.roleName.in, ['SALES', 'ADMIN']);
  assert.equal(calls.where.accountStatus, 'ACTIVE');
  assert.deepEqual(calls.where.id, { not: 'actor' });
  assert.deepEqual(calls.data.map((row) => row.userId), ['sales', 'admin']);
});

test('direct notification helper suppresses delivery to inactive or missing owners', async () => {
  let created = 0;
  const inactiveTx = { user: { findFirst: async () => null }, notification: { create: async () => { created += 1; } } };
  assert.equal(await notifyActiveUser(inactiveTx, { userId: 'owner', notification: { title: 'x', message: 'x', type: 'x' } }), false);
  assert.equal(created, 0);
  const activeTx = { user: { findFirst: async ({ where }) => ({ id: where.id }) }, notification: { create: async () => { created += 1; } } };
  assert.equal(await notifyActiveUser(activeTx, { userId: 'owner', notification: { title: 'x', message: 'x', type: 'x' } }), true);
  assert.equal(created, 1);
});

test('notification list schema is strict, bounded, and typed', () => {
  assert.deepEqual(notificationListQuerySchema.parse({ unreadOnly: 'true' }), { limit: 20, unreadOnly: true });
  assert.equal(notificationListQuerySchema.safeParse({ limit: 51 }).success, false);
  assert.equal(notificationListQuerySchema.safeParse({ userId: crypto.randomUUID() }).success, false);
});

test('self notification routes require authentication and ownership is service-bound', () => {
  const routes = fs.readFileSync(new URL('../src/routes/self.js', import.meta.url), 'utf8');
  const service = fs.readFileSync(new URL('../src/services/notificationService.js', import.meta.url), 'utf8');
  assert.match(routes, /router\.use\(authenticate\)/);
  assert.match(routes, /unread-count/);
  assert.match(routes, /validateParams\(uuidParamSchema\)/);
  assert.match(service, /updateMany\(\{ where: \{ id, userId \}/);
  assert.match(service, /count\(\{ where: \{ userId, isRead: false \}/);
});

test('audit metadata is allow-listed and contains no credential, token, or contact fields', () => {
  for (const file of ['productRequestService.js', 'batchService.js', 'impactService.js', 'partnershipService.js', 'userService.js']) {
    const source = fs.readFileSync(new URL(`../src/services/${file}`, import.meta.url), 'utf8');
    const auditFragments = [...source.matchAll(/auditLog\.create\(\{ data: \{([\s\S]*?)\} \}\)/g)].map((match) => match[1]).join('\n');
    assert.doesNotMatch(auditFragments, /password|token|url|message|note|email|phone|contact/i, file);
    assert.match(auditFragments, /entityType/, file);
    assert.match(auditFragments, /entityId/, file);
  }
});

test('request status transition uses a conditional no-op guard before side effects', () => {
  const source = fs.readFileSync(new URL('../src/services/productRequestService.js', import.meta.url), 'utf8');
  const transition = source.slice(source.indexOf('export async function updateStatus'), source.indexOf('export async function addNote'));
  assert.match(transition, /updateMany\(\{ where: \{ id, status: previous\.status, NOT: \{ status \} \}/);
  assert.match(transition, /if \(transition\.count === 0\)/);
  assert.ok(transition.indexOf('if (transition.count === 0)') < transition.indexOf('requestActivity.create'));
  assert.match(transition, /notifyActiveUser/);
});

test('notification provider guards stale requests and cleans polling/listeners', () => {
  const source = fs.readFileSync(new URL('../../frontend/src/context/NotificationContext.jsx', import.meta.url), 'utf8');
  assert.match(source, /requestGeneration/);
  assert.match(source, /generation === requestGeneration\.current/);
  assert.match(source, /try \{/);
  assert.match(source, /catch \{/);
  assert.match(source, /60_000/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /removeEventListener\('focus'/);
  assert.match(source, /clearInterval/);
  assert.match(source, /void refresh\(\)/);
});

test('staff notification action URLs are registered, normalized, and role-aware', () => {
  const id = '123e4567-e89b-42d3-a456-426614174000';
  assert.equal(isSafeDashboardActionUrl('/dashboard/requests', 'SALES'), true);
  assert.equal(isSafeDashboardActionUrl('/dashboard/requests', 'IMPACT_MANAGER'), false);
  assert.equal(isSafeDashboardActionUrl(`/dashboard/partnerships/${id}`, 'SALES'), true);
  assert.equal(isSafeDashboardActionUrl(`/dashboard/partnerships/${id}`, 'OPERATIONS'), false);
  for (const unsafe of ['/dashboard/unknown', '/dashboard/%2e%2e/users', '/dashboard/../users', '/dashboard/users?x=1', '/dashboard/users#x', '/dashboard\\users', '//dashboard/users']) assert.equal(isSafeDashboardActionUrl(unsafe, 'ADMIN'), false, unsafe);
});

test('staff notifications pass the authenticated role into action URL validation', () => {
  const source = fs.readFileSync(new URL('../../frontend/src/pages/dashboard/StaffNotificationsPage.jsx', import.meta.url), 'utf8');
  assert.match(source, /const \{ user \} = useAuth\(\)/);
  assert.match(source, /isSafeDashboardActionUrl\(item\.actionUrl, user\?\.role\)/);
});
