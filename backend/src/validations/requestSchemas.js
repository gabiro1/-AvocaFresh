import { z } from 'zod';

export const cursorLimitSchema = z.coerce.number().int().min(1).max(50).default(20);
const limit = cursorLimitSchema;
const cursor = z.string().uuid().optional();
const text = (max) => z.string().trim().min(1).max(max).optional();
const pagination = { cursor, limit };

export const uuidParamSchema = z.object({ id: z.string().uuid() }).strict();

export const productRequestListQuerySchema = z.object({
  ...pagination,
  status: z.enum(['NEW', 'CONTACTED', 'ASSESSING', 'TRIAL_APPROVED', 'APPROVED', 'FULFILLED', 'REJECTED']).optional(),
  produceType: z.enum(['HASS', 'FUERTE', 'REED']).optional(),
  search: text(160),
}).strict();

export const batchListQuerySchema = z.object({
  ...pagination,
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'PACKAGED', 'SHIPPED']).optional(),
  produceType: z.enum(['HASS', 'FUERTE', 'REED']).optional(),
  search: text(160),
}).strict();

export const customerListQuerySchema = z.object({
  ...pagination, search: text(160),
  customerType: z.enum(['WHOLESALE', 'RETAIL', 'DISTRIBUTOR', 'PROCESSOR']).optional(),
}).strict();

export const farmerListQuerySchema = z.object({
  ...pagination,
  province: text(100),
  cooperativeId: z.string().uuid().optional(),
  supplyStatus: z.enum(['ACTIVE', 'INACTIVE', 'ONBOARDING']).optional(),
  search: text(160),
}).strict();

export const wasteCollectionListQuerySchema = z.object({
  ...pagination,
  processingStatus: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
  search: text(160),
}).strict();

export const impactListQuerySchema = z.object({
  ...pagination,
  category: text(100),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  published: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  search: text(160),
}).strict();

export const qualityTestListQuerySchema = z.object({
  ...pagination,
  result: z.enum(['PASS', 'FAIL', 'CONDITIONAL']).optional(),
  search: text(160),
}).strict();

export const partnershipListQuerySchema = z.object({
  ...pagination,
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']).optional(),
  partnershipType: z.enum(['DISTRIBUTOR', 'RETAILER', 'PROCESSOR', 'LOGISTICS', 'OTHER']).optional(),
  search: text(160),
}).strict();
