import { Router } from 'express';
import * as controller from '../controllers/roleController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams } from '../middleware/validate.js';
import { z } from 'zod';

const router = Router();
router.use(authenticate, authorizePermissions(P.ROLE_MANAGE));

const uuidParams = z.object({ id: z.string().uuid() });

const createBody = z.object({
  name: z.string().trim().min(2).max(50).transform((v) => v.toUpperCase().replace(/\s+/g, '_')),
  label: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  permissions: z.array(z.string()).default([]),
  sortOrder: z.number().int().min(0).default(0),
}).strict();

const updateBody = z.object({
  label: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
  permissions: z.array(z.string()).optional(),
  sortOrder: z.number().int().min(0).optional(),
}).strict();

router.get('/', controller.list);
router.get('/:id', validateParams(uuidParams), controller.detail);
router.post('/', validate(createBody), controller.create);
router.patch('/:id', validateParams(uuidParams), validate(updateBody), controller.update);
router.delete('/:id', validateParams(uuidParams), controller.remove);

export default router;
