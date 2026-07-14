import { Router } from 'express';
import * as controller from '../controllers/impactController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateQuery } from '../middleware/validate.js';
import { createImpactSchema } from '../validations/operationalSchemas.js';
import { impactListQuerySchema } from '../validations/requestSchemas.js';

const router = Router();

router.get('/', controller.getPublic);
router.get('/all', authenticate, authorizePermissions(P.IMPACT_READ), validateQuery(impactListQuerySchema), controller.getAll);
router.post('/', authenticate, authorizePermissions(P.IMPACT_CREATE), validate(createImpactSchema), controller.create);

export default router;
