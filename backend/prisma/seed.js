import argon2 from 'argon2';
import { fileURLToPath } from 'node:url';
import prisma from '../src/config/prisma.js';
import { PERMISSIONS as P } from '../src/config/permissions.js';

export const DEMO_PASSWORD = 'AvocaFresh2026!';

const DEFAULT_ROLES = [
  { name: 'ADMIN', label: 'Administrator', description: 'Full system access', isSystem: true, sortOrder: 1, permissions: Object.values(P) },
  { name: 'EXECUTIVE', label: 'Executive', description: 'Read-only strategic overview', isSystem: true, sortOrder: 2, permissions: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.CUSTOMER_READ, P.BATCH_READ, P.FARMER_READ, P.WASTE_COLLECTION_READ, P.IMPACT_READ, P.PARTNERSHIP_READ, P.SETTINGS_MANAGE] },
  { name: 'OPERATIONS', label: 'Operations', description: 'Manage production, requests, and supply', isSystem: true, sortOrder: 3, permissions: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.REQUEST_UPDATE, P.REQUEST_NOTE_CREATE, P.CUSTOMER_READ, P.BATCH_READ, P.BATCH_CREATE, P.BATCH_UPDATE, P.FARMER_READ, P.FARMER_CREATE, P.WASTE_COLLECTION_READ, P.WASTE_COLLECTION_CREATE] },
  { name: 'QUALITY_CONTROL', label: 'Quality Control', description: 'Manage quality testing', isSystem: true, sortOrder: 4, permissions: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.BATCH_READ, P.QUALITY_TEST_CREATE] },
  { name: 'SALES', label: 'Sales', description: 'Manage requests, customers, and partnerships', isSystem: true, sortOrder: 5, permissions: [P.DASHBOARD_VIEW, P.REQUEST_READ, P.REQUEST_UPDATE, P.REQUEST_NOTE_CREATE, P.CUSTOMER_READ, P.CUSTOMER_CREATE, P.PARTNERSHIP_READ, P.PARTNERSHIP_UPDATE] },
  { name: 'IMPACT_MANAGER', label: 'Impact Manager', description: 'Manage impact and supply network', isSystem: true, sortOrder: 6, permissions: [P.DASHBOARD_VIEW, P.FARMER_READ, P.WASTE_COLLECTION_READ, P.IMPACT_READ, P.IMPACT_CREATE] },
  { name: 'CLIENT', label: 'Client', description: 'External client account', isSystem: true, sortOrder: 7, permissions: [P.ACCOUNT_READ, P.ACCOUNT_UPDATE] },
];

export const DEMO_USERS = [
  ['admin@avocafresh.rw', 'Jean-Pierre Niyonzima', 'ADMIN'],
  ['executive@avocafresh.rw', 'Marie Claire Uwimana', 'EXECUTIVE'],
  ['operations@avocafresh.rw', 'Emmanuel Habimana', 'OPERATIONS'],
  ['quality@avocafresh.rw', 'Diane Mukamana', 'QUALITY_CONTROL'],
  ['sales@avocafresh.rw', 'Patrick Mugabo', 'SALES'],
  ['impact@avocafresh.rw', 'Ange Iris Uwera', 'IMPACT_MANAGER'],
  ['farmer.client@avocafresh.rw', 'Jean-Bosco Nshimiyimana', 'CLIENT'],
  ['exporter.client@avocafresh.rw', 'Grace Mukamurigo', 'CLIENT'],
];

const date = (value) => new Date(`${value}T09:00:00.000Z`);

async function upsertWithoutUnique(model, where, data) {
  const existing = await model.findFirst({ where, select: { id: true } });
  return existing
    ? model.update({ where: { id: existing.id }, data })
    : model.create({ data: { ...where, ...data } });
}

export async function seed(db = prisma, env = process.env) {
  const allowedEnvironment = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
  if (!allowedEnvironment || env.DEMO_SEED_ENABLED !== 'true') {
    throw new Error('Demo seed refused: set NODE_ENV to development or test and DEMO_SEED_ENABLED=true.');
  }

  console.log('Creating clearly labelled DEVELOPMENT demo data...');
  const password = await argon2.hash(DEMO_PASSWORD, { type: argon2.argon2id });

  for (const role of DEFAULT_ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { label: role.label, description: role.description, permissions: role.permissions, isSystem: role.isSystem, sortOrder: role.sortOrder },
      create: role,
    });
  }
  console.log(`Upserted ${DEFAULT_ROLES.length} roles.`);

  const users = {};
  for (const [email, name, roleName] of DEMO_USERS) {
    users[roleName === 'CLIENT' ? email : roleName] = await db.user.upsert({
      where: { email },
      update: { name, roleName, accountStatus: 'ACTIVE', password },
      create: { email, name, roleName, accountStatus: 'ACTIVE', password },
    });
  }

  const farmerUser = users['farmer.client@avocafresh.rw'];
  const exporterUser = users['exporter.client@avocafresh.rw'];
  await db.clientProfile.upsert({
    where: { userId: farmerUser.id },
    update: { clientType: 'FARMER', province: 'Western Province', district: 'Nyabihu', sector: 'Jenda', produceTypes: ['HASS', 'FUERTE'], estimatedVolume: 18 },
    create: { userId: farmerUser.id, clientType: 'FARMER', province: 'Western Province', district: 'Nyabihu', sector: 'Jenda', produceTypes: ['HASS', 'FUERTE'], estimatedVolume: 18 },
  });
  await db.clientProfile.upsert({
    where: { userId: exporterUser.id },
    update: { clientType: 'EXPORTER', province: 'City of Kigali', district: 'Gasabo', produceTypes: ['HASS'], estimatedVolume: 120 },
    create: { userId: exporterUser.id, clientType: 'EXPORTER', province: 'City of Kigali', district: 'Gasabo', produceTypes: ['HASS'], estimatedVolume: 120 },
  });

  const farmerCustomer = await db.customer.upsert({
    where: { userId: farmerUser.id },
    update: { name: 'Demo Farmer Customer Record', email: farmerUser.email, company: 'Demo Nyabihu Orchard', customerType: 'PROCESSOR', country: 'Rwanda' },
    create: { userId: farmerUser.id, name: 'Demo Farmer Customer Record', email: farmerUser.email, company: 'Demo Nyabihu Orchard', customerType: 'PROCESSOR', country: 'Rwanda' },
  });
  const exporterCustomer = await db.customer.upsert({
    where: { userId: exporterUser.id },
    update: { name: 'Demo Exporter Customer Record', email: exporterUser.email, company: 'Demo Great Lakes Exporters', customerType: 'DISTRIBUTOR', country: 'Rwanda' },
    create: { userId: exporterUser.id, name: 'Demo Exporter Customer Record', email: exporterUser.email, company: 'Demo Great Lakes Exporters', customerType: 'DISTRIBUTOR', country: 'Rwanda' },
  });

  const cooperative = await db.cooperative.upsert({
    where: { name: 'DEMO Virunga Avocado Cooperative' },
    update: { province: 'Northern Province', district: 'Musanze', contactName: 'DEMO Cooperative Contact', contactEmail: 'cooperative@avocafresh.rw' },
    create: { name: 'DEMO Virunga Avocado Cooperative', province: 'Northern Province', district: 'Musanze', contactName: 'DEMO Cooperative Contact', contactEmail: 'cooperative@avocafresh.rw' },
  });
  const farmer = await db.farmer.upsert({
    where: { farmerId: 'DEMO-FARMER-001' },
    update: { userId: farmerUser.id, name: 'Demo Farmer Supplier Profile', email: farmerUser.email, province: 'Western Province', district: 'Nyabihu', sector: 'Jenda', cooperativeId: cooperative.id, supplyStatus: 'ACTIVE', hectares: 4.5, avocadoTrees: 620 },
    create: { farmerId: 'DEMO-FARMER-001', userId: farmerUser.id, name: 'Demo Farmer Supplier Profile', email: farmerUser.email, province: 'Western Province', district: 'Nyabihu', sector: 'Jenda', cooperativeId: cooperative.id, supplyStatus: 'ACTIVE', hectares: 4.5, avocadoTrees: 620 },
  });

  const requests = [
    ['DEMO-REQ-FARMER-001', farmerUser, farmerCustomer, users.SALES, 'Demo Nyabihu Orchard', 'HASS', 8, 'NEW'],
    ['DEMO-REQ-FARMER-002', farmerUser, farmerCustomer, users.OPERATIONS, 'Demo Nyabihu Orchard', 'FUERTE', 12, 'ASSESSING'],
    ['DEMO-REQ-EXPORT-001', exporterUser, exporterCustomer, users.SALES, 'Demo Great Lakes Exporters', 'HASS', 75, 'TRIAL_APPROVED'],
    ['DEMO-REQ-EXPORT-002', exporterUser, exporterCustomer, null, 'Demo Great Lakes Exporters', 'HASS', 110, 'APPROVED'],
    ['DEMO-REQ-ANON-001', null, null, null, 'Demo Unowned Prospect', 'REED', 25, 'CONTACTED'],
    ['DEMO-REQ-DONE-001', exporterUser, exporterCustomer, users.OPERATIONS, 'Demo Great Lakes Exporters', 'HASS', 60, 'FULFILLED'],
  ];
  for (const [reference, owner, customer, assigned, company, produceType, quantity, status] of requests) {
    await db.productRequest.upsert({
      where: { reference },
      update: { ownerUserId: owner?.id ?? null, customerId: customer?.id ?? null, assignedUserId: assigned?.id ?? null, company, contactName: owner?.name ?? 'Demo Prospect Contact',       email: owner?.email ?? 'prospect@avocafresh.rw', produceType, quantity, unit: 'tonnes', customerType: customer?.customerType ?? 'WHOLESALE', status, purpose: 'DEMO data for workflow verification' },
      create: { reference, ownerUserId: owner?.id, customerId: customer?.id, assignedUserId: assigned?.id, company, contactName: owner?.name ?? 'DEMO Prospect Contact', email: owner?.email ?? 'prospect@avocafresh.rw', produceType, quantity, unit: 'tonnes', customerType: customer?.customerType ?? 'WHOLESALE', status, purpose: 'DEMO data for workflow verification' },
    });
  }

  const batches = [
    ['DEMO-BATCH-2026-001', 'IN_PROGRESS', 'HASS', 18, '2026-07-10', null],
    ['DEMO-BATCH-2026-002', 'COMPLETED', 'FUERTE', 12, '2026-07-05', ['PASS', users.QUALITY_CONTROL.name]],
    ['DEMO-BATCH-2026-003', 'PACKAGED', 'HASS', 30, '2026-06-28', ['CONDITIONAL', users.QUALITY_CONTROL.name]],
  ];
  for (const [batchNumber, status, produceType, quantity, productionDate, qc] of batches) {
    const batch = await db.productionBatch.upsert({ where: { batchNumber }, update: { status, produceType, quantity, unit: 'tonnes', productionDate: date(productionDate), notes: 'DEMO operational batch' }, create: { batchNumber, status, produceType, quantity, unit: 'tonnes', productionDate: date(productionDate), notes: 'DEMO operational batch' } });
    if (qc) await upsertWithoutUnique(db.qualityControlTest, { batchId: batch.id, testerName: `DEMO — ${qc[1]}`, testDate: date(productionDate) }, { result: qc[0], notes: 'DEMO quality-control result', weightKg: 12.5, blemishCount: qc[0] === 'PASS' ? 1 : 4, ripenessLevel: 3 });
  }

  await db.wasteCollection.upsert({ where: { reference: 'DEMO-WASTE-2026-001' }, update: { farmerId: farmer.id, cooperativeId: cooperative.id, collectionDate: date('2026-07-08'), quantityKg: 460, processingStatus: 'COMPLETED', notes: 'DEMO waste recovery collection' }, create: { reference: 'DEMO-WASTE-2026-001', farmerId: farmer.id, cooperativeId: cooperative.id, collectionDate: date('2026-07-08'), quantityKg: 460, processingStatus: 'COMPLETED', notes: 'DEMO waste recovery collection' } });
  await upsertWithoutUnique(db.impactRecord, { title: 'DEMO — Avocado waste diverted', year: 2026 }, { description: 'Clearly labelled demonstration impact metric.', category: 'Circular economy', metricValue: 0.46, metricUnit: 'tonnes', isPublished: false });
  await upsertWithoutUnique(db.partnershipInquiry, { company: 'DEMO East Africa Cold Chain', email: 'partnership@avocafresh.rw' }, { contactName: 'DEMO Partnership Contact', partnershipType: 'LOGISTICS', status: 'UNDER_REVIEW', message: 'DEMO partnership inquiry', assignedUserId: users.SALES.id });
  await upsertWithoutUnique(db.notification, { userId: farmerUser.id, type: 'DEMO_SEED', actionUrl: '/account/requests' }, { title: 'DEMO notification', message: 'This development-only notification demonstrates the account inbox.', isRead: false, metadata: { demo: true } });
  await upsertWithoutUnique(db.auditLog, { userId: users.ADMIN.id, action: 'DEMO_SEED_CREATED', entityType: 'DemoDataset' }, { entityId: 'phase-12', details: { demo: true, note: 'Development-only seed marker' } });

  const SETTINGS_DEFAULTS = [
    { key: 'company_name', value: 'AvocaFresh Ltd', group: 'company', label: 'Company Name' },
    { key: 'company_email', value: 'info@avocafresh.rw', group: 'company', label: 'Contact Email' },
    { key: 'company_phone', value: '+250 788 000 000', group: 'company', label: 'Contact Phone' },
    { key: 'company_address', value: 'Kigali, Rwanda', group: 'company', label: 'Address' },
    { key: 'coating_enabled', value: true, group: 'operations', label: 'Coating Production Active' },
    { key: 'max_batch_size_kg', value: 5000, group: 'operations', label: 'Max Batch Size (kg)' },
    { key: 'quality_auto_approve', value: false, group: 'operations', label: 'Auto-approve QC Pass' },
    { key: 'email_notifications', value: true, group: 'notifications', label: 'Email Notifications' },
    { key: 'request_alerts', value: true, group: 'notifications', label: 'New Request Alerts' },
    { key: 'batch_alerts', value: true, group: 'notifications', label: 'Batch Status Alerts' },
    { key: 'session_timeout_minutes', value: 480, group: 'security', label: 'Session Timeout (minutes)' },
    { key: 'require_2fa', value: false, group: 'security', label: 'Require 2FA for Staff' },
  ];
  for (const s of SETTINGS_DEFAULTS) {
    await db.systemSetting.upsert({ where: { key: s.key }, update: {}, create: s });
  }
  console.log(`  ✓ ${SETTINGS_DEFAULTS.length} system settings seeded`);

  console.log('\n========================================');
  console.log('  DEVELOPMENT DEMO ACCOUNTS');
  console.log('========================================\n');
  console.log(`Shared password: ${DEMO_PASSWORD}\n`);
  console.log('Role                | Email                         | Name');
  console.log('--------------------|-------------------------------|---------------------------');
  for (const [email, name, role] of DEMO_USERS) {
    const r = role.padEnd(19);
    const e = email.padEnd(31);
    console.log(`${r}| ${e}| ${name}`);
  }
  console.log('\n========================================');
  console.log('These identities are fictional and must not be used in production.');
  console.log('========================================\n');
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) seed().catch((error) => { console.error('Demo seed failed:', error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
