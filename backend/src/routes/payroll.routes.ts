import { Router } from 'express';
import {
  getPayrolls,
  generatePayroll,
  upsertPayroll,
  updatePayrollStatus,
} from '../controllers/payroll.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(requireAuth, requireCompanyContext);

// Employees see only their own payslips; HR/admin see the whole company
router.get('/', getPayrolls);

// Payroll processing is restricted to HR and Company Admin
router.post('/generate', requireRole([Role.COMPANY_ADMIN, Role.HR]), generatePayroll);
router.post('/', requireRole([Role.COMPANY_ADMIN, Role.HR]), upsertPayroll);
router.patch('/:id/status', requireRole([Role.COMPANY_ADMIN, Role.HR]), updatePayrollStatus);

export default router;
