import { Router } from 'express';
import * as controller from '../controllers/batchController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { createBatchSchema, updateBatchSchema, qualityTestSchema } from '../validations/operationalSchemas.js';
import { batchListQuerySchema, qualityTestListQuerySchema, uuidParamSchema } from '../validations/requestSchemas.js';

const router = Router();

router.get('/', authenticate, authorizePermissions(P.BATCH_READ), validateQuery(batchListQuerySchema), controller.getAll);
router.get('/quality-tests', authenticate, authorizePermissions(P.BATCH_READ), validateQuery(qualityTestListQuerySchema), controller.getQualityTests);
router.get('/:id', authenticate, authorizePermissions(P.BATCH_READ), validateParams(uuidParamSchema), controller.getById);
router.post('/', authenticate, authorizePermissions(P.BATCH_CREATE), validate(createBatchSchema), controller.create);
router.patch('/:id', authenticate, authorizePermissions(P.BATCH_UPDATE), validateParams(uuidParamSchema), validate(updateBatchSchema), controller.update);
router.post('/:id/quality-tests', authenticate, authorizePermissions(P.QUALITY_TEST_CREATE), validateParams(uuidParamSchema), validate(qualityTestSchema), controller.addQualityTest);

export default router;
