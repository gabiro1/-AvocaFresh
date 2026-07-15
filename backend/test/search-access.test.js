import test from 'node:test';
import assert from 'node:assert/strict';
import { searchAccessForPermissions } from '../src/services/searchService.js';
import { PERMISSIONS as P, ROLE_PERMISSIONS } from '../src/config/permissions.js';

const ALL_CATEGORIES = ['people', 'requests', 'batches', 'farmers', 'customers', 'partnerships'];

function allFalse(access) {
  for (const key of ALL_CATEGORIES) {
    assert.equal(access[key], false, `expected ${key} to be false`);
  }
}

function allTrue(access) {
  for (const key of ALL_CATEGORIES) {
    assert.equal(access[key], true, `expected ${key} to be true`);
  }
}

test('searchAccessForPermissions returns all false for empty permissions', () => {
  allFalse(searchAccessForPermissions([]));
});

test('searchAccessForPermissions decisions are based on PERMISSIONS constants', () => {
  const access = searchAccessForPermissions([P.USER_MANAGE]);
  assert.equal(access.people, true);
  assert.equal(access.requests, false);
  assert.equal(access.batches, false);
  assert.equal(access.farmers, false);
  assert.equal(access.customers, false);
  assert.equal(access.partnerships, false);

  const none = searchAccessForPermissions([P.USER_MANAGE + ':typo']);
  allFalse(none);
});

test('CLIENT receives no internal search category access', () => {
  const perms = ROLE_PERMISSIONS.CLIENT;
  allFalse(searchAccessForPermissions(perms));
});

test('QUALITY_CONTROL can search requests and batches but not people, farmers, customers, or partnerships', () => {
  const perms = ROLE_PERMISSIONS.QUALITY_CONTROL;
  const access = searchAccessForPermissions(perms);
  assert.equal(access.people, false);
  assert.equal(access.requests, true);
  assert.equal(access.batches, true);
  assert.equal(access.farmers, false);
  assert.equal(access.customers, false);
  assert.equal(access.partnerships, false);
});

test('SALES can search requests, customers, and partnerships, but not people, batches, or farmers', () => {
  const perms = ROLE_PERMISSIONS.SALES;
  const access = searchAccessForPermissions(perms);
  assert.equal(access.people, false);
  assert.equal(access.requests, true);
  assert.equal(access.batches, false);
  assert.equal(access.farmers, false);
  assert.equal(access.customers, true);
  assert.equal(access.partnerships, true);
});

test('ADMIN receives all six search categories', () => {
  allTrue(searchAccessForPermissions(ROLE_PERMISSIONS.ADMIN));
});

test('IMPACT_MANAGER can search farmers but not other categories', () => {
  const perms = ROLE_PERMISSIONS.IMPACT_MANAGER;
  const access = searchAccessForPermissions(perms);
  assert.equal(access.people, false);
  assert.equal(access.requests, false);
  assert.equal(access.batches, false);
  assert.equal(access.farmers, true);
  assert.equal(access.customers, false);
  assert.equal(access.partnerships, false);
});

test('OPERATIONS can search requests, batches, farmers, and customers', () => {
  const perms = ROLE_PERMISSIONS.OPERATIONS;
  const access = searchAccessForPermissions(perms);
  assert.equal(access.people, false);
  assert.equal(access.requests, true);
  assert.equal(access.batches, true);
  assert.equal(access.farmers, true);
  assert.equal(access.customers, true);
  assert.equal(access.partnerships, false);
});

test('searchAccessForPermissions returns the standard six-category shape', () => {
  const access = searchAccessForPermissions(ROLE_PERMISSIONS.ADMIN);
  assert.deepEqual(Object.keys(access).sort(), ALL_CATEGORIES.sort());
});
