import { Request, Response } from 'express';
import { z } from 'zod';
import { LeaveStatus, LeaveType, Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';
import { logAudit } from '../utils/audit';

const toDateOnly = (value: Date): Date =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));

const isPrivileged = (role: string) =>
  role === 'COMPANY_ADMIN' || role === 'HR' || role === 'SUPER_ADMIN';

const createSchema = z.object({
  leaveType: z.nativeEnum(LeaveType),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().max(500).nullish(),
});

const decisionSchema = z.object({
  status: z.enum([LeaveStatus.APPROVED, LeaveStatus.REJECTED]),
});

const listQuerySchema = z.object({
  status: z.nativeEnum(LeaveStatus).optional(),
  employeeId: z.string().uuid().optional(),
});

const getOwnEmployee = async (userId: string) =>
  prisma.employee.findUnique({ where: { userId }, select: { id: true, companyId: true } });

export const getLeaveRequests = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const query = listQuerySchema.parse(req.query);
  const where: Prisma.LeaveRequestWhereInput = { companyId };

  if (isPrivileged(req.user!.role)) {
    if (query.employeeId) where.employeeId = query.employeeId;
  } else {
    const own = await getOwnEmployee(req.user!.userId);
    if (!own) return res.status(403).json({ error: 'No employee record for this user' });
    where.employeeId = own.id;
  }

  if (query.status) where.status = query.status;

  const requests = await prisma.leaveRequest.findMany({
    where,
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(requests);
};

/** Employees apply for their own leave; the employee is taken from the token. */
export const createLeaveRequest = async (req: Request, res: Response) => {
  const own = await getOwnEmployee(req.user!.userId);
  if (!own) return res.status(403).json({ error: 'No employee record for this user' });

  const data = createSchema.parse(req.body);
  const startDate = toDateOnly(new Date(data.startDate));
  const endDate = toDateOnly(new Date(data.endDate));

  if (endDate < startDate) {
    return res.status(400).json({ error: 'endDate must be on or after startDate' });
  }

  // Block double-booking against anything not already rejected.
  const overlapping = await prisma.leaveRequest.findFirst({
    where: {
      employeeId: own.id,
      status: { in: [LeaveStatus.PENDING, LeaveStatus.APPROVED] },
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
  });
  if (overlapping) {
    return res.status(400).json({ error: 'Overlaps an existing leave request' });
  }

  const request = await prisma.leaveRequest.create({
    data: {
      companyId: own.companyId,
      employeeId: own.id,
      leaveType: data.leaveType,
      startDate,
      endDate,
      reason: data.reason ?? null,
    },
  });

  res.status(201).json(request);
};

/** Approve or reject. Only pending requests can be decided. */
export const decideLeaveRequest = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');
  const { status } = decisionSchema.parse(req.body);

  const existing = await prisma.leaveRequest.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Leave request not found' });
  if (existing.status !== LeaveStatus.PENDING) {
    return res.status(400).json({ error: `Request is already ${existing.status.toLowerCase()}` });
  }

  const request = await prisma.leaveRequest.update({
    where: { id },
    data: { status },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: status,
    entityType: 'LeaveRequest',
    entityId: id,
  });

  res.json(request);
};

/** An employee may withdraw their own request while it is still pending. */
export const cancelLeaveRequest = async (req: Request, res: Response) => {
  const id = param(req, 'id');

  const own = await getOwnEmployee(req.user!.userId);
  if (!own) return res.status(403).json({ error: 'No employee record for this user' });

  const existing = await prisma.leaveRequest.findFirst({
    where: { id, employeeId: own.id },
  });
  if (!existing) return res.status(404).json({ error: 'Leave request not found' });
  if (existing.status !== LeaveStatus.PENDING) {
    return res.status(400).json({ error: 'Only pending requests can be cancelled' });
  }

  await prisma.leaveRequest.delete({ where: { id } });

  res.json({ message: 'Leave request cancelled' });
};
