import { Router } from 'express';
import { getStats } from '../controllers/dashboard.controller';
import { requireAuth, requireCompanyContext } from '../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth, requireCompanyContext);

router.get('/stats', getStats);

export default router;
