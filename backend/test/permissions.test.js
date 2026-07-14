import test from 'node:test';
import assert from 'node:assert/strict';
import { PERMISSIONS as P, ROLE_PERMISSIONS, hasPermissions } from '../src/config/permissions.js';
import { authorizePermissions } from '../src/middleware/auth.js';

const roles = ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER', 'CLIENT'];

test('permission map explicitly covers every application role', () => {
  assert.deepEqual(Object.keys(ROLE_PERMISSIONS), roles);
});

test('CLIENT can access only its account resources, not internal resources', () => {
  assert.deepEqual(ROLE_PERMISSIONS.CLIENT, [P.ACCOUNT_READ, P.ACCOUNT_UPDATE]);
  assert.equal(hasPermissions('CLIENT', [P.DASHBOARD_VIEW]), false);
  assert.equal(hasPermissions('CLIENT', [P.REQUEST_READ]), false);
  assert.equal(hasPermissions('CLIENT', [P.ACCOUNT_READ]), true);
  assert.equal(hasPermissions('ADMIN', [P.ACCOUNT_READ]), false);
});

test('EXECUTIVE has operational read access but no mutation permission', () => {
  const reads = [P.DASHBOARD_VIEW, P.REQUEST_READ, P.CUSTOMER_READ, P.BATCH_READ, P.FARMER_READ, P.WASTE_COLLECTION_READ, P.IMPACT_READ, P.PARTNERSHIP_READ];
  for (const permission of reads) assert.equal(hasPermissions('EXECUTIVE', [permission]), true);
  for (const permission of Object.values(P).filter((permission) => !reads.includes(permission))) {
    assert.equal(hasPermissions('EXECUTIVE', [permission]), false);
  }
});

test('partnership status writes are restricted to ADMIN and SALES', () => {
  assert.equal(hasPermissions('ADMIN', [P.PARTNERSHIP_UPDATE]), true);
  assert.equal(hasPermissions('SALES', [P.PARTNERSHIP_UPDATE]), true);
  for (const role of ['EXECUTIVE','OPERATIONS','QUALITY_CONTROL','IMPACT_MANAGER','CLIENT']) assert.equal(hasPermissions(role,[P.PARTNERSHIP_UPDATE]),false);
});

test('all seven roles have deterministic decisions for every permission', () => {
  for (const role of roles) {
    for (const permission of Object.values(P)) {
      assert.equal(typeof hasPermissions(role, [permission]), 'boolean');
    }
  }
});

function invoke(user) {
  let status;
  let body;
  let nextCalled = false;
  const req = { user };
  const res = {
    status(value) { status = value; return this; },
    json(value) { body = value; return this; },
  };
  authorizePermissions(P.DASHBOARD_VIEW)(req, res, () => { nextCalled = true; });
  return { status, body, nextCalled };
}

test('permission middleware distinguishes unauthenticated 401 from forbidden 403', () => {
  const unauthenticated = invoke(undefined);
  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.body.error.code, 'UNAUTHORIZED');

  const client = invoke({ role: 'CLIENT' });
  assert.equal(client.status, 403);
  assert.equal(client.body.error.code, 'FORBIDDEN');

  const staff = invoke({ role: 'OPERATIONS' });
  assert.equal(staff.nextCalled, true);
});
