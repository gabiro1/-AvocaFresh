import { z } from 'zod';

const optionalText = (max) => z.string().trim().min(1).max(max).nullable().optional();

export const accountProfilePatchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: optionalText(40),
  organizationName: optionalText(160),
  country: optionalText(100),
  province: optionalText(100),
  district: optionalText(100),
  sector: optionalText(100),
  produceTypes: z.array(z.enum(['HASS', 'FUERTE', 'REED'])).max(3).optional(),
  estimatedVolume: z.number().nonnegative().nullable().optional(),
  memberCount: z.number().int().positive().nullable().optional(),
  clientType: z.enum(['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS', 'OTHER']).optional(),
}).strict().superRefine((value, ctx) => {
  if (!Object.keys(value).length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'At least one profile field is required' });
  if (value.clientType && value.clientType !== 'FARMER' && !value.organizationName) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['organizationName'], message: 'Organization name is required' });
  if (value.clientType === 'COOPERATIVE' && !value.memberCount) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Member count is required' });
  if (value.clientType && ['FARMER','COOPERATIVE','PACKHOUSE','EXPORTER','AGRIBUSINESS'].includes(value.clientType)) {
    for (const key of ['province','district']) if (!value[key]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `${key} is required` });
    if (!value.produceTypes?.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['produceTypes'], message: 'Select at least one produce type' });
  }
  if (value.clientType && value.clientType !== 'FARMER' && value.sector) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sector'], message: 'Sector is only valid for farmers' });
  if (value.clientType && value.clientType !== 'COOPERATIVE' && value.memberCount) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Member count is only valid for cooperatives' });
});

export const accountRequestListQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['NEW', 'CONTACTED', 'ASSESSING', 'TRIAL_APPROVED', 'APPROVED', 'FULFILLED', 'REJECTED']).optional(),
  produceType: z.enum(['HASS', 'FUERTE', 'REED']).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((value) => new Date(`${value}T00:00:00.000Z`)).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((value) => new Date(`${value}T00:00:00.000Z`)).optional(),
}).strict().refine((value) => !value.from || !value.to || value.from <= value.to, { message: '`from` must not be after `to`' });

export const notificationListQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  unreadOnly: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
}).strict();
