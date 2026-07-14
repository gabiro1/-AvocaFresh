import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validateParams, validateQuery, validate } from '../middleware/validate.js';
import { notificationListQuerySchema } from '../validations/accountSchemas.js';
import { uuidParamSchema } from '../validations/requestSchemas.js';
import * as controller from '../controllers/accountController.js';
import { z } from 'zod';

const router = Router();
router.use(authenticate);
router.get('/profile', controller.getSelfProfile);
const updateSelfProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(40).optional(),
}).strict();
router.patch('/profile', validate(updateSelfProfileSchema), controller.updateSelfProfile);
router.get('/notifications', validateQuery(notificationListQuerySchema), controller.getNotifications);
router.get('/notifications/unread-count', controller.getUnreadNotificationCount);
router.patch('/notifications/read-all', controller.markAllNotificationsRead);
router.patch('/notifications/:id/read', validateParams(uuidParamSchema), controller.markNotificationRead);
export default router;
