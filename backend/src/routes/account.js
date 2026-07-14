import { Router } from 'express';
import * as controller from '../controllers/accountController.js';
import { authenticate, authorize, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';
import { uuidParamSchema } from '../validations/requestSchemas.js';
import { accountProfilePatchSchema, accountRequestListQuerySchema, notificationListQuerySchema } from '../validations/accountSchemas.js';

const router = Router();
router.use(authenticate, authorize('CLIENT'), authorizePermissions(P.ACCOUNT_READ));
router.get('/profile', controller.getProfile);
router.get('/overview', controller.getOverview);
router.patch('/profile', authorizePermissions(P.ACCOUNT_UPDATE), validate(accountProfilePatchSchema), controller.updateProfile);
router.get('/requests', validateQuery(accountRequestListQuerySchema), controller.getRequests);
router.get('/requests/:id', validateParams(uuidParamSchema), controller.getRequest);
router.get('/notifications', validateQuery(notificationListQuerySchema), controller.getNotifications);
router.patch('/notifications/read-all', controller.markAllNotificationsRead);
router.patch('/notifications/:id/read', validateParams(uuidParamSchema), controller.markNotificationRead);
export default router;
