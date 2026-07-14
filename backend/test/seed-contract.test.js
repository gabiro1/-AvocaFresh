import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { seed } from '../prisma/seed.js';

const source = await readFile(new URL('../prisma/seed.js', import.meta.url), 'utf8');

test('demo seed covers every staff role and both required client types', () => {
  for (const role of ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER']) {
    assert.match(source, new RegExp(`'${role}'`));
  }
  assert.match(source, /clientType: 'FARMER'/);
  assert.match(source, /clientType: 'EXPORTER'/);
  assert.match(source, /accountStatus: 'ACTIVE'/);
});

test('demo seed has stable idempotency keys and a fail-closed allow-list guard', () => {
  for (const model of ['user', 'clientProfile', 'customer', 'cooperative', 'farmer', 'productRequest', 'productionBatch', 'wasteCollection']) {
    assert.match(source, new RegExp(`db\\.${model}\\.upsert\\(`), `${model} must use a unique-key upsert`);
  }
  assert.match(source, /findFirst\(\{ where, select: \{ id: true \} \}\)/);
  assert.match(source, /env\.NODE_ENV === 'development' \|\| env\.NODE_ENV === 'test'/);
  assert.match(source, /env\.DEMO_SEED_ENABLED !== 'true'/);
  assert.doesNotMatch(source, /admin123|@avocafresh\.com/);
});

test('demo seed refuses unsafe environments before database access', async () => {
  const db = new Proxy({}, { get() { throw new Error('database was accessed'); } });
  for (const env of [
    {},
    { NODE_ENV: 'Development', DEMO_SEED_ENABLED: 'true' },
    { NODE_ENV: 'production', DEMO_SEED_ENABLED: 'true' },
    { NODE_ENV: 'development', DEMO_SEED_ENABLED: 'false' },
    { NODE_ENV: 'test', DEMO_SEED_ENABLED: 'TRUE' },
  ]) {
    await assert.rejects(seed(db, env), /Demo seed refused/);
  }
});

test('demo seed allow contract is exact and explicit', () => {
  assert.match(source, /allowedEnvironment/);
  assert.match(source, /DEMO_SEED_ENABLED === 'true'|DEMO_SEED_ENABLED !== 'true'/);
});

test('only the farmer client is activated as an operational supplier', () => {
  const farmerLinks = [...source.matchAll(/userId: farmerUser\.id/g)].length;
  assert.ok(farmerLinks >= 3, 'farmer must link ClientProfile, Customer, and Farmer');
  assert.equal([...source.matchAll(/farmerId:[^\n]*exporterUser/g)].length, 0);
  assert.match(source, /ownerUserId: owner\?\.id/);
});
