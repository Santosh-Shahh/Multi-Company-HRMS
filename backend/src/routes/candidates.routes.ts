import { Router } from 'express';
import {
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
} from '../controllers/candidates.controller';
import { requireAuth, requireRole, requireCompanyContext } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(requireAuth, requireCompanyContext);

// Recruitment is an HR function; plain employees have no access
router.use(requireRole([Role.COMPANY_ADMIN, Role.HR, Role.SUPER_ADMIN]));

router.get('/', getCandidates);
router.post('/', createCandidate);
router.put('/:id', updateCandidate);
router.delete('/:id', deleteCandidate);

export default router;
