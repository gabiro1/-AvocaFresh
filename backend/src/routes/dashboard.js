import { Router } from 'express';
import * as controller from '../controllers/dashboardController.js';
import { authenticate, authorizePermissions } from '../middleware/auth.js';
import { PERMISSIONS as P } from '../config/permissions.js';

const router = Router();

router.get('/overview', authenticate, authorizePermissions(P.DASHBOARD_VIEW), controller.getOverview);

export default router;
