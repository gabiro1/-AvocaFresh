import test from 'node:test';
import assert from 'node:assert/strict';
import { validateParams, validateQuery } from '../src/middleware/validate.js';
import { partnershipListQuerySchema, productRequestListQuerySchema, qualityTestListQuerySchema, uuidParamSchema } from '../src/validations/requestSchemas.js';

function run(middleware, requestPart) {
  const req = requestPart;
  let status;
  let body;
  let nextCalled = false;
  const res = {
    status(value) { status = value; return this; },
    json(value) { body = value; return this; },
  };
  middleware(req, res, () => { nextCalled = true; });
  return { req, status, body, nextCalled };
}

test('list validation supplies a typed bounded default limit', () => {
  const result = run(validateQuery(productRequestListQuerySchema), { query: {} });
  assert.equal(result.nextCalled, true);
  assert.equal(result.req.validatedQuery.limit, 20);
  assert.equal(typeof result.req.validatedQuery.limit, 'number');
});

test('list validation coerces safe values and rejects unknown or out-of-range input', () => {
  const valid = run(validateQuery(productRequestListQuerySchema), {
    query: { limit: '50', status: 'NEW', search: ' avocado ' },
  });
  assert.deepEqual(valid.req.validatedQuery, { limit: 50, status: 'NEW', search: 'avocado' });

  for (const query of [{ limit: '51' }, { limit: 'NaN' }, { unexpected: 'field' }]) {
    const invalid = run(validateQuery(productRequestListQuerySchema), { query });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
  }
});

test('quality and partnership filters are strict and typed', () => {
  assert.deepEqual(qualityTestListQuerySchema.parse({result:'PASS',search:' Batch '}),{limit:20,result:'PASS',search:'Batch'});
  assert.deepEqual(partnershipListQuerySchema.parse({status:'UNDER_REVIEW',partnershipType:'LOGISTICS'}),{limit:20,status:'UNDER_REVIEW',partnershipType:'LOGISTICS'});
  assert.throws(()=>partnershipListQuerySchema.parse({status:'OPEN'}));
});

test('UUID parameter validation separates validated parameters from raw input', () => {
  const id = '3f241101-e2bb-4255-8caf-4136c566a962';
  const valid = run(validateParams(uuidParamSchema), { params: { id } });
  assert.equal(valid.req.validatedParams.id, id);

  const invalid = run(validateParams(uuidParamSchema), { params: { id: 'not-an-id' } });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.message, 'Invalid route parameters');
});
