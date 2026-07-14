import { Router } from 'express';
import * as controller from '../controllers/farmerController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { createFarmerSchema } from '../validations/operationalSchemas.js';
import { farmerListQuerySchema, uuidParamSchema } from '../validations/requestSchemas.js';

const router = Router();

router.get('/', authenticate, authorizePermissions(P.FARMER_READ), validateQuery(farmerListQuerySchema), controller.getAll);
router.get('/:id', authenticate, authorizePermissions(P.FARMER_READ), validateParams(uuidParamSchema), controller.getById);
router.post('/', authenticate, authorizePermissions(P.FARMER_CREATE), validate(createFarmerSchema), controller.create);

export default router;
