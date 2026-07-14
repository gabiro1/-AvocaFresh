import { Router } from 'express';
import * as controller from '../controllers/userController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { inviteUserBody, updateRoleBody, updateStatusBody, usersQuery, uuidParams } from '../validations/userSchemas.js';

const router = Router();
router.use(authenticate, authorizePermissions(P.USER_MANAGE));
router.get('/', validateQuery(usersQuery), controller.list);
router.post('/invite', validate(inviteUserBody), controller.invite);
router.get('/:id', validateParams(uuidParams), controller.detail);
router.patch('/:id/role', validateParams(uuidParams), validate(updateRoleBody), controller.role);
router.patch('/:id/status', validateParams(uuidParams), validate(updateStatusBody), controller.status);
export default router;
