import prisma from '../config/prisma.js';
import { ForbiddenError } from '../errors/AppError.js';

const RECENT_LIMIT = 6;
const ACTIVE_BATCHES = ['PLANNED', 'IN_PROGRESS'];
const ACTIVE_REQUESTS = ['NEW', 'CONTACTED', 'ASSESSING', 'TRIAL_APPROVED', 'APPROVED'];
export const QC_QUEUE_ELIGIBLE_STATUSES = Object.freeze(['IN_PROGRESS', 'COMPLETED', 'PACKAGED']);
export const ADMIN_STAFF_FILTER = Object.freeze({ role: Object.freeze({ not: 'CLIENT' }) });
export const getQcRateCutoff = (now = new Date()) => new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
export const calculatePassRate = (results) => {
  const total = Object.values(results).reduce((sum, count) => sum + count, 0);
  return total ? Math.round(((results.PASS || 0) / total) * 100) : null;
};

export const DASHBOARD_CONTRACT_BY_ROLE = Object.freeze({
  ADMIN: Object.freeze({ metrics: ['staffAccounts', 'requests', 'activeBatches', 'activeFarmers', 'pendingCollections', 'publishedImpact'], sections: ['requestsByStatus', 'recentRequests', 'activeBatches'] }),
  EXECUTIVE: Object.freeze({ metrics: ['requests', 'activeRequests', 'fulfilledRequests', 'completedBatches', 'qualityTestPassRate90d', 'activeFarmers', 'publishedImpact'], sections: ['requestsByStatus', 'recentBatches'] }),
  OPERATIONS: Object.freeze({ metrics: ['activeBatches', 'requestQueue', 'openCollections', 'collectionKg'], sections: ['activeBatches', 'requestQueue', 'collections'] }),
  QUALITY_CONTROL: Object.freeze({ metrics: ['batchesWithoutPassingQc', 'passedTests', 'failedTests', 'conditionalTests'], sections: ['batchesWithoutPassingQc', 'recentTests', 'qualityResults'] }),
  SALES: Object.freeze({ metrics: ['requests', 'activePipeline', 'fulfilledRequests', 'customers'], sections: ['requestsByStatus', 'recentRequests'] }),
  IMPACT_MANAGER: Object.freeze({ metrics: ['publishedImpact', 'activeFarmers', 'completedCollections', 'collectedWasteKg'], sections: ['recentImpact'] }),
});

const countBy = (rows, key) => Object.fromEntries(rows.map((row) => [row[key], row._count._all]));
const requestSelect = { id: true, reference: true, company: true, produceType: true, quantity: true, unit: true, status: true, createdAt: true };
const batchSelect = { id: true, batchNumber: true, status: true, produceType: true, quantity: true, unit: true, productionDate: true };
const collectionSelect = { id: true, reference: true, collectionDate: true, quantityKg: true, processingStatus: true, farmer: { select: { name: true } } };

async function adminOverview() {
  const [staffAccounts, requests, activeBatches, activeFarmers, pendingCollections, publishedImpact, requestsByStatus, recentRequests, batches] = await Promise.all([
    prisma.user.count({ where: ADMIN_STAFF_FILTER }), prisma.productRequest.count(), prisma.productionBatch.count({ where: { status: { in: ACTIVE_BATCHES } } }),
    prisma.farmer.count({ where: { supplyStatus: 'ACTIVE' } }), prisma.wasteCollection.count({ where: { processingStatus: 'PENDING' } }),
    prisma.impactRecord.count({ where: { isPublished: true } }), prisma.productRequest.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.productRequest.findMany({ take: RECENT_LIMIT, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: requestSelect }),
    prisma.productionBatch.findMany({ where: { status: { in: ACTIVE_BATCHES } }, take: RECENT_LIMIT, orderBy: [{ productionDate: 'asc' }, { id: 'asc' }], select: batchSelect }),
  ]);
  return { metrics: { staffAccounts, requests, activeBatches, activeFarmers, pendingCollections, publishedImpact }, breakdowns: { requestsByStatus: countBy(requestsByStatus, 'status') }, lists: { recentRequests, activeBatches: batches } };
}

async function executiveOverview() {
  const qcCutoff = getQcRateCutoff();
  const [requests, activeRequests, fulfilledRequests, completedBatches, tests, activeFarmers, publishedImpact, statuses, batches] = await Promise.all([
    prisma.productRequest.count(), prisma.productRequest.count({ where: { status: { in: ACTIVE_REQUESTS } } }), prisma.productRequest.count({ where: { status: 'FULFILLED' } }),
    prisma.productionBatch.count({ where: { status: { in: ['COMPLETED', 'PACKAGED', 'SHIPPED'] } } }),
    prisma.qualityControlTest.groupBy({ by: ['result'], where: { testDate: { gte: qcCutoff } }, _count: { _all: true } }), prisma.farmer.count({ where: { supplyStatus: 'ACTIVE' } }),
    prisma.impactRecord.count({ where: { isPublished: true } }), prisma.productRequest.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.productionBatch.findMany({ where: { status: { in: ['COMPLETED', 'PACKAGED', 'SHIPPED'] } }, take: RECENT_LIMIT, orderBy: [{ productionDate: 'desc' }, { id: 'desc' }], select: batchSelect }),
  ]);
  const qc = countBy(tests, 'result');
  return { metrics: { requests, activeRequests, fulfilledRequests, completedBatches, qualityTestPassRate90d: calculatePassRate(qc), activeFarmers, publishedImpact }, units: { qualityTestPassRate90d: '%' }, breakdowns: { requestsByStatus: countBy(statuses, 'status') }, lists: { recentBatches: batches } };
}

async function operationsOverview() {
  const [activeBatches, requestQueue, openCollections, kg, batches, requests, collections] = await Promise.all([
    prisma.productionBatch.count({ where: { status: { in: ACTIVE_BATCHES } } }), prisma.productRequest.count({ where: { status: { in: ACTIVE_REQUESTS } } }),
    prisma.wasteCollection.count({ where: { processingStatus: { in: ['PENDING', 'IN_PROGRESS'] } } }), prisma.wasteCollection.aggregate({ where: { processingStatus: { in: ['PENDING', 'IN_PROGRESS'] } }, _sum: { quantityKg: true } }),
    prisma.productionBatch.findMany({ where: { status: { in: ACTIVE_BATCHES } }, take: RECENT_LIMIT, orderBy: [{ productionDate: 'asc' }, { id: 'asc' }], select: batchSelect }),
    prisma.productRequest.findMany({ where: { status: { in: ACTIVE_REQUESTS } }, take: RECENT_LIMIT, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], select: requestSelect }),
    prisma.wasteCollection.findMany({ where: { processingStatus: { in: ['PENDING', 'IN_PROGRESS'] } }, take: RECENT_LIMIT, orderBy: [{ collectionDate: 'asc' }, { id: 'asc' }], select: collectionSelect }),
  ]);
  return { metrics: { activeBatches, requestQueue, openCollections, collectionKg: kg._sum.quantityKg || 0 }, units: { collectionKg: 'kg' }, lists: { activeBatches: batches, requestQueue: requests, collections } };
}

async function qualityOverview() {
  const queueWhere = { status: { in: QC_QUEUE_ELIGIBLE_STATUSES }, qualityTests: { none: { result: 'PASS' } } };
  const [batchesWithoutPassingQc, results, batches, tests] = await Promise.all([
    prisma.productionBatch.count({ where: queueWhere }), prisma.qualityControlTest.groupBy({ by: ['result'], _count: { _all: true } }),
    prisma.productionBatch.findMany({ where: queueWhere, take: RECENT_LIMIT, orderBy: [{ productionDate: 'asc' }, { id: 'asc' }], select: batchSelect }),
    prisma.qualityControlTest.findMany({ take: RECENT_LIMIT, orderBy: [{ testDate: 'desc' }, { id: 'desc' }], select: { id: true, testDate: true, result: true, testerName: true, batch: { select: { id: true, batchNumber: true, produceType: true } } } }),
  ]);
  const qualityResults = countBy(results, 'result');
  return { metrics: { batchesWithoutPassingQc, passedTests: qualityResults.PASS || 0, failedTests: qualityResults.FAIL || 0, conditionalTests: qualityResults.CONDITIONAL || 0 }, breakdowns: { qualityResults }, lists: { batchesWithoutPassingQc: batches, recentTests: tests } };
}

async function salesOverview() {
  const [requests, activePipeline, fulfilledRequests, customers, statuses, recentRequests] = await Promise.all([
    prisma.productRequest.count(), prisma.productRequest.count({ where: { status: { in: ACTIVE_REQUESTS } } }), prisma.productRequest.count({ where: { status: 'FULFILLED' } }), prisma.customer.count(),
    prisma.productRequest.groupBy({ by: ['status'], _count: { _all: true } }), prisma.productRequest.findMany({ take: RECENT_LIMIT, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: requestSelect }),
  ]);
  return { metrics: { requests, activePipeline, fulfilledRequests, customers }, breakdowns: { requestsByStatus: countBy(statuses, 'status') }, lists: { recentRequests } };
}

async function impactOverview() {
  const [publishedImpact, activeFarmers, completedCollections, waste, records] = await Promise.all([
    prisma.impactRecord.count({ where: { isPublished: true } }), prisma.farmer.count({ where: { supplyStatus: 'ACTIVE' } }), prisma.wasteCollection.count({ where: { processingStatus: 'COMPLETED' } }),
    prisma.wasteCollection.aggregate({ where: { processingStatus: 'COMPLETED' }, _sum: { quantityKg: true } }),
    prisma.impactRecord.findMany({ where: { isPublished: true }, take: RECENT_LIMIT, orderBy: [{ year: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }], select: { id: true, title: true, category: true, metricValue: true, metricUnit: true, year: true, createdAt: true } }),
  ]);
  return { metrics: { publishedImpact, activeFarmers, completedCollections, collectedWasteKg: waste._sum.quantityKg || 0 }, units: { collectedWasteKg: 'kg' }, lists: { recentImpact: records } };
}

const handlers = { ADMIN: adminOverview, EXECUTIVE: executiveOverview, OPERATIONS: operationsOverview, QUALITY_CONTROL: qualityOverview, SALES: salesOverview, IMPACT_MANAGER: impactOverview };
export async function getOverview(user) {
  const handler = handlers[user?.role];
  if (!handler) throw new ForbiddenError('Dashboard access is restricted to staff');
  return { success: true, data: { role: user.role, ...(await handler()) } };
}
