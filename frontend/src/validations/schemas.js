import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(256, 'Password is too long'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Za-z]/, 'Password must contain a letter').regex(/\d/, 'Password must contain a number'),
  role: z.enum(['CLIENT', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER']),
  clientType: z.enum(['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS', 'OTHER']).optional(),
  organizationName: z.string().trim().max(160).optional(),
  phone: z.string().trim().min(7, 'Enter a valid phone number').max(30),
  country: z.string().trim().min(2, 'Country is required').max(100),
  province: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  sector: z.string().trim().max(100).optional(),
  produceTypes: z.array(z.enum(['HASS', 'FUERTE', 'REED'])).default([]),
  estimatedVolume: z.union([z.coerce.number().positive(), z.literal('')]).optional(),
  memberCount: z.union([z.coerce.number().int().positive(), z.literal('')]).optional(),
}).superRefine((data, ctx) => {
  if (data.role === 'CLIENT') {
    if (!data.clientType) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Client type is required' });
      return;
    }
    const operationalTypes = ['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS'];
    if (data.clientType !== 'FARMER' && !data.organizationName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['organizationName'], message: 'Organization name is required' });
    }
    if (operationalTypes.includes(data.clientType)) {
      if (!data.province) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['province'], message: 'Province is required' });
      if (!data.district) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['district'], message: 'District is required' });
      if (!data.produceTypes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['produceTypes'], message: 'Select at least one produce type' });
    }
    if (data.clientType === 'COOPERATIVE' && !data.memberCount) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Member count is required' });
    if (data.clientType !== 'COOPERATIVE' && data.memberCount !== undefined && data.memberCount !== '') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Only cooperatives provide member count' });
    if (data.clientType !== 'FARMER' && data.sector) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sector'], message: 'Only farmers provide a sector' });
    if (!operationalTypes.includes(data.clientType) && (data.province || data.district || data.produceTypes.length || (data.estimatedVolume !== undefined && data.estimatedVolume !== ''))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Operational details are not valid for this client type' });
    }
  } else {
    if (data.clientType) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Client type is only for client accounts' });
    if (data.province) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['province'], message: 'Not applicable for this role' });
    if (data.district) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['district'], message: 'Not applicable for this role' });
    if (data.produceTypes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['produceTypes'], message: 'Not applicable for this role' });
    if (data.sector) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sector'], message: 'Not applicable for this role' });
    if (data.memberCount !== undefined && data.memberCount !== '') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Not applicable for this role' });
    if (data.estimatedVolume !== undefined && data.estimatedVolume !== '') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['estimatedVolume'], message: 'Not applicable for this role' });
  }
});

export const productRequestSchema = z.object({
  company: z.string().min(2, 'Company name is required'),
  contactName: z.string().min(2, 'Contact name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  produceType: z.string().min(1, 'Please select a produce type'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  unit: z.string().min(1, 'Please select a unit'),
  customerType: z.enum(['WHOLESALE', 'RETAIL', 'DISTRIBUTOR', 'PROCESSOR']),
  deliveryDate: z.string().optional(),
  packagingPreference: z.string().trim().max(200).optional(),
  purpose: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(2, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export const partnershipSchema = z.object({
  company: z.string().trim().min(2, 'Company name is required').max(160),
  contactName: z.string().trim().min(2, 'Contact name is required').max(100),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().trim().max(30).optional(),
  partnershipType: z.enum(['DISTRIBUTOR', 'RETAILER', 'PROCESSOR', 'LOGISTICS', 'OTHER']),
  message: z.string().trim().max(2000).optional(),
});
