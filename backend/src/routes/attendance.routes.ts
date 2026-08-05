import { Router } from 'express';
import {
  getAttendance,
  checkIn,
  checkOut,
  getMyToday,
  upsertAttendance,
  deleteAttendance,
} from '../controllers/attendance.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(requireAuth, requireCompanyContext);

// Self-service: any authenticated employee can punch their own clock
router.get('/me/today', getMyToday);
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);

// Listing is scoped to the caller's own records unless they are HR/admin
router.get('/', getAttendance);

// Manual corrections are restricted to HR and Company Admin
router.post('/', requireRole([Role.COMPANY_ADMIN, Role.HR]), upsertAttendance);
router.delete('/:id', requireRole([Role.COMPANY_ADMIN, Role.HR]), deleteAttendance);

export default router;
