import { Router } from 'express';
import {
  getLeaveRequests,
  createLeaveRequest,
  decideLeaveRequest,
  cancelLeaveRequest,
} from '../controllers/leaves.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(requireAuth, requireCompanyContext);

// Listing is scoped to the caller's own requests unless they are HR/admin
router.get('/', getLeaveRequests);

// Employees apply for and withdraw their own leave
router.post('/', createLeaveRequest);
router.delete('/:id', cancelLeaveRequest);

// Only HR and Company Admin can approve or reject
router.patch('/:id/decision', requireRole([Role.COMPANY_ADMIN, Role.HR]), decideLeaveRequest);

export default router;
