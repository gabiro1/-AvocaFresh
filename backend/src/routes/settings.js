import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as controller from '../controllers/settingController.js';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const settingValueSchema = z.union([z.string(), z.number(), z.boolean()]);
const updateSchema = z.object({
  settings: z.array(z.object({ key: z.string().min(1).max(100), value: settingValueSchema }).strict()).min(1).max(50),
}).strict();

router.get('/', controller.getAll);
router.get('/:group', controller.getGroup);
router.put('/', validate(updateSchema), controller.updateMany);
router.post('/reset', controller.resetDefaults);

export default router;
