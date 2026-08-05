import { Request, Response } from 'express';
import { z } from 'zod';
import { AttendanceStatus, Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';
import { logAudit } from '../utils/audit';

/** Midnight UTC for a date, matching the @db.Date column used for `date`. */
const toDateOnly = (value: Date): Date =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));

/** Employees may only see their own records; HR and admins see everyone's. */
const isPrivileged = (role: string) =>
  role === 'COMPANY_ADMIN' || role === 'HR' || role === 'SUPER_ADMIN';

const listQuerySchema = z.object({
  employeeId: z.string().uuid().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

const manualSchema = z.object({
  employeeId: z.string().uuid(),
  date: z.string(),
  checkIn: z.string(),
  checkOut: z.string().nullish(),
  status: z.nativeEnum(AttendanceStatus),
});

/** Resolves the Employee row for the requesting user, if they have one. */
const getOwnEmployee = async (userId: string) =>
  prisma.employee.findUnique({ where: { userId }, select: { id: true, companyId: true } });

export const getAttendance = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const query = listQuerySchema.parse(req.query);
  const where: Prisma.AttendanceWhereInput = { companyId };

  if (isPrivileged(req.user!.role)) {
    if (query.employeeId) where.employeeId = query.employeeId;
  } else {
    const own = await getOwnEmployee(req.user!.userId);
    if (!own) return res.status(403).json({ error: 'No employee record for this user' });
    where.employeeId = own.id;
  }

  if (query.from || query.to) {
    where.date = {
      ...(query.from && { gte: toDateOnly(new Date(query.from)) }),
      ...(query.to && { lte: toDateOnly(new Date(query.to)) }),
    };
  }

  const records = await prisma.attendance.findMany({
    where,
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
    orderBy: { date: 'desc' },
    take: 500,
  });

  res.json(records);
};

/** Marks the caller present for today. Idempotent: re-checking in is rejected. */
export const checkIn = async (req: Request, res: Response) => {
  const own = await getOwnEmployee(req.user!.userId);
  if (!own) return res.status(403).json({ error: 'No employee record for this user' });

  const now = new Date();
  const today = toDateOnly(now);

  const existing = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: own.id, date: today } },
  });
  if (existing) return res.status(400).json({ error: 'Already checked in today' });

  const record = await prisma.attendance.create({
    data: {
      companyId: own.companyId,
      employeeId: own.id,
      date: today,
      checkIn: now,
      status: AttendanceStatus.PRESENT,
    },
  });

  res.status(201).json(record);
};

export const checkOut = async (req: Request, res: Response) => {
  const own = await getOwnEmployee(req.user!.userId);
  if (!own) return res.status(403).json({ error: 'No employee record for this user' });

  const today = toDateOnly(new Date());

  const existing = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: own.id, date: today } },
  });
  if (!existing) return res.status(400).json({ error: 'No check-in found for today' });
  if (existing.checkOut) return res.status(400).json({ error: 'Already checked out today' });

  const record = await prisma.attendance.update({
    where: { id: existing.id },
    data: { checkOut: new Date() },
  });

  res.json(record);
};

/** Today's record for the caller, so the UI knows which action to offer. */
export const getMyToday = async (req: Request, res: Response) => {
  const own = await getOwnEmployee(req.user!.userId);
  if (!own) return res.json(null);

  const record = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId: own.id, date: toDateOnly(new Date()) } },
  });

  res.json(record);
};

/** HR override for corrections and backfilling absences. */
export const upsertAttendance = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const data = manualSchema.parse(req.body);

  const employee = await prisma.employee.findFirst({
    where: { id: data.employeeId, companyId },
  });
  if (!employee) return res.status(404).json({ error: 'Employee not found in this company' });

  const date = toDateOnly(new Date(data.date));
  const checkIn = new Date(data.checkIn);
  const checkOut = data.checkOut ? new Date(data.checkOut) : null;

  if (checkOut && checkOut < checkIn) {
    return res.status(400).json({ error: 'checkOut must be after checkIn' });
  }

  const record = await prisma.attendance.upsert({
    where: { employeeId_date: { employeeId: data.employeeId, date } },
    create: {
      companyId,
      employeeId: data.employeeId,
      date,
      checkIn,
      checkOut,
      status: data.status,
    },
    update: { checkIn, checkOut, status: data.status },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'UPSERT',
    entityType: 'Attendance',
    entityId: record.id,
  });

  res.json(record);
};

export const deleteAttendance = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');

  const existing = await prisma.attendance.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Attendance record not found' });

  await prisma.attendance.delete({ where: { id } });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'DELETE',
    entityType: 'Attendance',
    entityId: id,
  });

  res.json({ message: 'Attendance record deleted successfully' });
};
