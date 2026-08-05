import { Router } from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departments.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(requireAuth, requireCompanyContext);

router.get('/', getDepartments);

// Only HR and Company Admin can manage departments
router.post('/', requireRole([Role.COMPANY_ADMIN, Role.HR]), createDepartment);
router.put('/:id', requireRole([Role.COMPANY_ADMIN, Role.HR]), updateDepartment);
router.delete('/:id', requireRole([Role.COMPANY_ADMIN]), deleteDepartment);

export default router;
