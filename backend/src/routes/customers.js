import { Router } from 'express';
import * as controller from '../controllers/customerController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { createCustomerSchema } from '../validations/operationalSchemas.js';
import { customerListQuerySchema, uuidParamSchema } from '../validations/requestSchemas.js';

const router = Router();

router.get('/', authenticate, authorizePermissions(P.CUSTOMER_READ), validateQuery(customerListQuerySchema), controller.getAll);
router.get('/:id', authenticate, authorizePermissions(P.CUSTOMER_READ), validateParams(uuidParamSchema), controller.getById);
router.post('/', authenticate, authorizePermissions(P.CUSTOMER_CREATE), validate(createCustomerSchema), controller.create);

export default router;
