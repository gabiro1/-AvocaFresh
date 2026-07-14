import { z } from 'zod';

export const staffRoles = ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER'];
export const accountStatuses = ['ACTIVE', 'INVITED', 'SUSPENDED', 'DISABLED'];
export const uuidParams = z.object({ id: z.string().uuid() }).strict();
export const usersQuery = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum([...staffRoles, 'CLIENT']).optional(),
  status: z.enum(accountStatuses).optional(),
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
}).strict();
export const inviteUserBody = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  role: z.enum(staffRoles),
}).strict();
export const updateRoleBody = z.object({ role: z.enum(staffRoles) }).strict();
export const updateStatusBody = z.object({ status: z.enum(['ACTIVE', 'SUSPENDED', 'DISABLED']) }).strict();
export const invitationTokenParams = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/i) }).strict();
export const acceptInvitationBody = z.object({
  password: z.string().min(12).max(256)
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/\d/, 'Password must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain a special character'),
}).strict();
