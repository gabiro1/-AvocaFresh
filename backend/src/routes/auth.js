import { Router } from 'express';
import { login, register, getMe, logout, changePassword } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import { inspectInvitation, acceptInvitation } from '../controllers/userController.js';
import { acceptInvitationBody, invitationTokenParams } from '../validations/userSchemas.js';
import { validateParams } from '../middleware/validate.js';

const router = Router();
router.get('/invitations/:token', validateParams(invitationTokenParams), inspectInvitation);
router.post('/invitations/:token/accept', validateParams(invitationTokenParams), validate(acceptInvitationBody), acceptInvitation);

const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(256),
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(256).regex(/[A-Za-z]/, 'Password must contain a letter').regex(/\d/, 'Password must contain a number'),
  role: z.enum(['CLIENT', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER']),
  clientType: z.enum(['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS', 'OTHER']).optional(),
  organizationName: z.string().trim().max(160).optional(),
  phone: z.string().trim().min(7).max(30),
  country: z.string().trim().min(2).max(100),
  province: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  sector: z.string().trim().max(100).optional(),
  produceTypes: z.array(z.enum(['HASS', 'FUERTE', 'REED'])).max(3).default([]),
  estimatedVolume: z.coerce.number().positive().optional(),
  memberCount: z.coerce.number().int().positive().optional(),
}).strict().superRefine((data, ctx) => {
  if (data.role === 'CLIENT') {
    if (!data.clientType) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Client type is required for client accounts' });
      return;
    }
    const operationalTypes = ['FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS'];
    if (data.clientType !== 'FARMER' && !data.organizationName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['organizationName'], message: 'Organization name is required for this client type' });
    }
    if (operationalTypes.includes(data.clientType)) {
      if (!data.province) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['province'], message: 'Province is required' });
      if (!data.district) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['district'], message: 'District is required' });
      if (!data.produceTypes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['produceTypes'], message: 'Select at least one produce type' });
    }
    if (data.clientType === 'COOPERATIVE' && !data.memberCount) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Member count is required for cooperatives' });
    if (data.clientType !== 'COOPERATIVE' && data.memberCount !== undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Member count is only valid for cooperatives' });
    if (data.clientType !== 'FARMER' && data.sector) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sector'], message: 'Sector is only valid for farmers' });
    if (!operationalTypes.includes(data.clientType) && (data.province || data.district || data.produceTypes.length || data.estimatedVolume !== undefined)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Operational profile fields are not valid for this client type' });
    }
  } else {
    if (data.clientType) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['clientType'], message: 'Client type is only valid for client accounts' });
    if (data.province) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['province'], message: 'Not applicable for this role' });
    if (data.district) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['district'], message: 'Not applicable for this role' });
    if (data.sector) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sector'], message: 'Not applicable for this role' });
    if (data.produceTypes.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['produceTypes'], message: 'Not applicable for this role' });
    if (data.memberCount !== undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['memberCount'], message: 'Not applicable for this role' });
    if (data.estimatedVolume !== undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['estimatedVolume'], message: 'Not applicable for this role' });
  }
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, getMe);
router.post('/logout', logout);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: z.string().min(8).max(256).regex(/[A-Za-z]/, 'Password must contain a letter').regex(/\d/, 'Password must contain a number'),
}).strict();
router.put('/password', authenticate, validate(changePasswordSchema), changePassword);

export default router;
