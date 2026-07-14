import { Router } from 'express';
import * as controller from '../controllers/productRequestController.js';
import { authenticate, authorizePermissions, optionalAuthenticate } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { z } from 'zod';
import { requestNoteSchema } from '../validations/operationalSchemas.js';
import { productRequestListQuerySchema, uuidParamSchema } from '../validations/requestSchemas.js';

const router = Router();

const createSchema = z.object({
  company: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  produceType: z.enum(['HASS', 'FUERTE', 'REED']),
  quantity: z.number().min(1),
  unit: z.string().min(1),
  customerType: z.enum(['WHOLESALE', 'RETAIL', 'DISTRIBUTOR', 'PROCESSOR']),
  deliveryDate: z.string().optional(),
  packagingPreference: z.string().trim().min(1).max(200).optional(),
  purpose: z.string().trim().min(1).max(500).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict();

const statusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'ASSESSING', 'TRIAL_APPROVED', 'APPROVED', 'FULFILLED', 'REJECTED']),
});

router.post('/', optionalAuthenticate, validate(createSchema), controller.create);
router.get('/', authenticate, authorizePermissions(P.REQUEST_READ), validateQuery(productRequestListQuerySchema), controller.getAll);
router.get('/:id', authenticate, authorizePermissions(P.REQUEST_READ), validateParams(uuidParamSchema), controller.getById);
router.patch('/:id/status', authenticate, authorizePermissions(P.REQUEST_UPDATE), validateParams(uuidParamSchema), validate(statusSchema), controller.updateStatus);
router.post('/:id/notes', authenticate, authorizePermissions(P.REQUEST_NOTE_CREATE), validateParams(uuidParamSchema), validate(requestNoteSchema), controller.addNote);

export default router;
