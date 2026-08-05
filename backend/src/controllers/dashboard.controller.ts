import { Request, Response } from 'express';
import { LeaveStatus } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { resolveCompanyId } from '../utils/scope';

const toDateOnly = (value: Date): Date =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));

/**
 * Counters for the dashboard cards. A SUPER_ADMIN without a `companyId` query
 * gets platform-wide totals; everyone else gets their own company's.
 */
export const getStats = async (req: Request, res: Response) => {
  const today = toDateOnly(new Date());
  const isSuperAdmin = req.user!.role === 'SUPER_ADMIN';
  const companyId = resolveCompanyId(req);

  if (isSuperAdmin && !companyId) {
    const [totalCompanies, totalEmployees, onLeaveToday, pendingRequests] = await Promise.all([
      prisma.company.count(),
      prisma.employee.count(),
      prisma.leaveRequest.count({
        where: {
          status: LeaveStatus.APPROVED,
          startDate: { lte: today },
          endDate: { gte: today },
        },
      }),
      prisma.leaveRequest.count({ where: { status: LeaveStatus.PENDING } }),
    ]);

    return res.json({ scope: 'platform', totalCompanies, totalEmployees, onLeaveToday, pendingRequests });
  }

  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const [totalEmployees, onLeaveToday, pendingRequests, presentToday, openPositions] =
    await Promise.all([
      prisma.employee.count({ where: { companyId } }),
      prisma.leaveRequest.count({
        where: {
          companyId,
          status: LeaveStatus.APPROVED,
          startDate: { lte: today },
          endDate: { gte: today },
        },
      }),
      prisma.leaveRequest.count({ where: { companyId, status: LeaveStatus.PENDING } }),
      prisma.attendance.count({ where: { companyId, date: today } }),
      prisma.candidate.count({
        where: { companyId, status: { in: ['APPLIED', 'INTERVIEWING', 'OFFERED'] } },
      }),
    ]);

  res.json({
    scope: 'company',
    totalEmployees,
    onLeaveToday,
    pendingRequests,
    presentToday,
    openPositions,
  });
};
