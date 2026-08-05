import { Router } from 'express';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
} from '../controllers/employees.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Require auth and company context for all employee routes
router.use(requireAuth, requireCompanyContext);

router.get('/', getEmployees);
router.get('/:id', getEmployeeById);

// Only HR and Company Admin can create/update employees
router.post('/', requireRole([Role.COMPANY_ADMIN, Role.HR]), createEmployee);
router.put('/:id', requireRole([Role.COMPANY_ADMIN, Role.HR]), updateEmployee);

export default router;
