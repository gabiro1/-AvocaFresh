import { Router } from 'express';
import * as controller from '../controllers/wasteCollectionController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateQuery } from '../middleware/validate.js';
import { createWasteCollectionSchema } from '../validations/operationalSchemas.js';
import { wasteCollectionListQuerySchema } from '../validations/requestSchemas.js';

const router = Router();

router.get('/', authenticate, authorizePermissions(P.WASTE_COLLECTION_READ), validateQuery(wasteCollectionListQuerySchema), controller.getAll);
router.post('/', authenticate, authorizePermissions(P.WASTE_COLLECTION_CREATE), validate(createWasteCollectionSchema), controller.create);

export default router;
