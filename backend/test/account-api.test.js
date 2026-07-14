import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, validateQuery } from '../src/middleware/validate.js';
import { accountProfilePatchSchema, accountRequestListQuerySchema } from '../src/validations/accountSchemas.js';
import { clientRequestDetailSelect, clientRequestListSelect, clientTimeline, ownedRequestWhere, validateMergedClientProfile } from '../src/services/accountService.js';
import { clientTypeToCustomerType, effectiveClientTypeForProfileUpdate } from '../src/services/clientClassification.js';

function run(middleware, req) {
  let status; let body; let nextCalled = false;
  const res = { status(value) { status = value; return this; }, json(value) { body = value; return this; } };
  middleware(req, res, () => { nextCalled = true; });
  return { req, status, body, nextCalled };
}

test('account request ownership is always selected by authenticated user id', () => {
  assert.deepEqual(ownedRequestWhere('client-a'), { ownerUserId: 'client-a' });
  assert.equal(ownedRequestWhere('client-a', { search: 'client-b@example.test' }).ownerUserId, 'client-a');
});

test('client request selections cannot include staff assignment or private notes', () => {
  for (const selection of [clientRequestListSelect, clientRequestDetailSelect]) {
    assert.equal(selection.assignedUser, undefined);
    assert.equal(selection.assignedUserId, undefined);
    assert.equal(selection.notes_records, undefined);
  }
  assert.deepEqual(Object.keys(clientRequestDetailSelect.activities), ['orderBy', 'select']);
  assert.deepEqual(Object.keys(clientRequestDetailSelect.activities.select), ['id', 'action', 'details', 'createdAt']);
});

test('account request filters are bounded, strict, and date ordered', () => {
  const valid = run(validateQuery(accountRequestListQuerySchema), { query: { limit: '50', from: '2026-01-01', to: '2026-02-01', search: ' AF-1 ' } });
  assert.equal(valid.nextCalled, true);
  assert.equal(valid.req.validatedQuery.limit, 50);
  assert.equal(valid.req.validatedQuery.search, 'AF-1');
  for (const query of [{ limit: '51' }, { unexpected: 'x' }, { from: '2026-02-01', to: '2026-01-01' }]) {
    assert.equal(run(validateQuery(accountRequestListQuerySchema), { query }).status, 400);
  }
});

test('account request end date covers the full calendar day with an exclusive boundary', () => {
  const to = new Date('2026-02-01T00:00:00.000Z');
  const where = ownedRequestWhere('client-a', { to });
  assert.equal(where.createdAt.lt.toISOString(), '2026-02-02T00:00:00.000Z');
  assert.equal(where.createdAt.lte, undefined);
});

test('profile updates reject privilege fields and accept safe profile fields', () => {
  const valid = run(validate(accountProfilePatchSchema), { body: { name: 'Client Name', organizationName: 'Client Co', province: 'Gauteng', district: 'Johannesburg', produceTypes: ['HASS'], clientType: 'EXPORTER' } });
  assert.equal(valid.nextCalled, true);
  assert.equal(valid.req.validatedBody.clientType, 'EXPORTER');
  for (const body of [{ role: 'ADMIN' }, { email: 'changed@example.test' }, { accountStatus: 'SUSPENDED' }, { clientType: 'COOPERATIVE', organizationName: 'Co-op', province: 'Gauteng', district: 'West', produceTypes: ['HASS'] }, {}]) {
    assert.equal(run(validate(accountProfilePatchSchema), { body }).status, 400);
  }
});

test('client safe request selections expose business request fields but no internal ownership', () => {
  for (const field of ['packagingPreference', 'purpose', 'followUpDate']) assert.equal(clientRequestListSelect[field], true);
  assert.equal(clientRequestListSelect.ownerUserId, undefined);
});

test('merged profile invariants reject partial patches that invalidate persisted business data', () => {
  const exporter = { clientType: 'EXPORTER', organizationName: 'Export Co', province: 'East', district: 'One', produceTypes: ['HASS'], sector: null, memberCount: null, estimatedVolume: 10 };
  assert.equal(validateMergedClientProfile(exporter), exporter);
  assert.throws(() => validateMergedClientProfile({ ...exporter, organizationName: null }), /Organization name/);
  assert.throws(() => validateMergedClientProfile({ ...exporter, district: null }), /Province and district/);
  assert.throws(() => validateMergedClientProfile({ ...exporter, memberCount: 4 }), /only valid for cooperatives/);
  assert.throws(() => validateMergedClientProfile({ ...exporter, clientType: 'COOPERATIVE', memberCount: null }), /Member count/);
});

test('client classification maps consistently to CRM customer types', () => {
  assert.equal(clientTypeToCustomerType('EXPORTER'), 'DISTRIBUTOR');
  assert.equal(clientTypeToCustomerType('PACKHOUSE'), 'PROCESSOR');
  assert.equal(clientTypeToCustomerType('AGRIBUSINESS'), 'PROCESSOR');
  for (const clientType of ['FARMER', 'COOPERATIVE', 'OTHER']) {
    assert.equal(clientTypeToCustomerType(clientType), 'WHOLESALE');
  }
});

test('legacy Customer creation preserves stored client classification on unrelated profile patch', () => {
  const data = { province: 'Gauteng' };
  const current = { clientProfile: { clientType: 'EXPORTER' } };
  const effectiveClientType = effectiveClientTypeForProfileUpdate(data, current);
  assert.equal(effectiveClientType, 'EXPORTER');
  assert.equal(clientTypeToCustomerType(effectiveClientType), 'DISTRIBUTOR');
});

test('client timeline excludes private activities and strips unsafe details', () => {
  const events = clientTimeline([
    { id: '1', action: 'INTERNAL_NOTE_ADDED', details: { note: 'private' }, createdAt: new Date() },
    { id: '2', action: 'STATUS_CHANGED', details: { newStatus: 'APPROVED', staffComment: 'private' }, createdAt: new Date() },
  ]);
  assert.equal(events.length, 1);
  assert.deepEqual(events[0].details, { newStatus: 'APPROVED' });
  assert.equal(JSON.stringify(events).includes('private'), false);
});
