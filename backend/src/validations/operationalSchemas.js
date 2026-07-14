import { z } from 'zod';

const optionalText = (max = 1000) => z.string().trim().max(max).optional();
const date = z.coerce.date();

export const createBatchSchema = z.object({
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'PACKAGED', 'SHIPPED']).optional(),
  produceType: z.enum(['HASS', 'FUERTE', 'REED']),
  quantity: z.coerce.number().positive(),
  unit: z.string().trim().min(1).max(30),
  productionDate: date,
  packagingDate: date.optional(),
  notes: optionalText(),
}).strict();

export const updateBatchSchema = createBatchSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field is required' },
);

export const qualityTestSchema = z.object({
  testDate: date.optional(),
  result: z.enum(['PASS', 'FAIL', 'CONDITIONAL']),
  testerName: z.string().trim().min(2).max(100),
  notes: optionalText(),
  weightKg: z.coerce.number().nonnegative().optional(),
  blemishCount: z.coerce.number().int().nonnegative().optional(),
  ripenessLevel: z.coerce.number().int().min(1).max(10).optional(),
}).strict();

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  phone: optionalText(30),
  company: optionalText(160),
  customerType: z.enum(['WHOLESALE', 'RETAIL', 'DISTRIBUTOR', 'PROCESSOR']),
  address: optionalText(300),
  country: optionalText(100),
}).strict();

export const createFarmerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()).optional(),
  phone: optionalText(30),
  province: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(100),
  sector: optionalText(100),
  cooperativeId: z.string().uuid().optional(),
  supplyStatus: z.enum(['ACTIVE', 'INACTIVE', 'ONBOARDING']).optional(),
  hectares: z.coerce.number().nonnegative().optional(),
  avocadoTrees: z.coerce.number().int().nonnegative().optional(),
}).strict();

export const createWasteCollectionSchema = z.object({
  collectionDate: date,
  quantityKg: z.coerce.number().positive(),
  processingStatus: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
  notes: optionalText(),
  farmerId: z.string().uuid(),
  cooperativeId: z.string().uuid().optional(),
}).strict();

export const createImpactSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: optionalText(2000),
  category: z.string().trim().min(1).max(100),
  metricValue: z.coerce.number().optional(),
  metricUnit: optionalText(50),
  year: z.coerce.number().int().min(2000).max(2100),
  isPublished: z.boolean().optional(),
}).strict();

export const requestNoteSchema = z.object({
  content: z.string().trim().min(1).max(2000),
}).strict();

export const createPartnershipSchema = z.object({
  company: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  phone: optionalText(30),
  partnershipType: z.enum(['DISTRIBUTOR', 'RETAILER', 'PROCESSOR', 'LOGISTICS', 'OTHER']),
  message: optionalText(2000),
}).strict();

export const updatePartnershipSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']),
}).strict();
