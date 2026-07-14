import test from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_STAFF_FILTER, calculatePassRate, DASHBOARD_CONTRACT_BY_ROLE, getQcRateCutoff, QC_QUEUE_ELIGIBLE_STATUSES } from '../src/services/dashboardService.js';

test('dashboard contracts cover every staff role and never CLIENT', () => {
  assert.deepEqual(Object.keys(DASHBOARD_CONTRACT_BY_ROLE).sort(), ['ADMIN', 'EXECUTIVE', 'IMPACT_MANAGER', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES']);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.CLIENT, undefined);
});

test('metric contracts use precise, non-misleading names', () => {
  assert.deepEqual(ADMIN_STAFF_FILTER, { role: { not: 'CLIENT' } });
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.ADMIN.metrics.includes('staffAccounts'), true);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.ADMIN.metrics.includes('users'), false);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.EXECUTIVE.metrics.includes('completedBatches'), true);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.EXECUTIVE.metrics.includes('qualityTestPassRate90d'), true);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.EXECUTIVE.metrics.includes('batchThroughput'), false);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.EXECUTIVE.metrics.includes('qualityPassRate'), false);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.OPERATIONS.metrics.includes('openCollections'), true);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.OPERATIONS.metrics.includes('pendingCollections'), false);
});

test('QC queue contract includes retest-eligible batches and excludes planned batches', () => {
  assert.deepEqual(QC_QUEUE_ELIGIBLE_STATUSES, ['IN_PROGRESS', 'COMPLETED', 'PACKAGED']);
  assert.deepEqual(DASHBOARD_CONTRACT_BY_ROLE.QUALITY_CONTROL.sections, ['batchesWithoutPassingQc', 'recentTests', 'qualityResults']);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.QUALITY_CONTROL.metrics.includes('batchesWithoutPassingQc'), true);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.QUALITY_CONTROL.metrics.includes('awaitingQc'), false);
});

test('90-day cutoff and pass-rate helpers are deterministic', () => {
  const now = new Date('2026-07-14T12:00:00.000Z');
  assert.equal(getQcRateCutoff(now).toISOString(), '2026-04-15T12:00:00.000Z');
  assert.equal(calculatePassRate({ PASS: 8, FAIL: 1, CONDITIONAL: 1 }), 80);
  assert.equal(calculatePassRate({}), null);
});

test('role contracts exclude unrelated domains and fabricated revenue', () => {
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.SALES.metrics.includes('activeBatches'), false);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.IMPACT_MANAGER.sections.includes('recentRequests'), false);
  assert.equal(DASHBOARD_CONTRACT_BY_ROLE.EXECUTIVE.metrics.includes('revenue'), false);
});
