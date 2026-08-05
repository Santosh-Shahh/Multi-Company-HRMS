import { Request, Response } from 'express';
import { z } from 'zod';
import { PayrollStatus, Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';
import { logAudit } from '../utils/audit';

const MONTH_YEAR = /^\d{4}-(0[1-9]|1[0-2])$/;

const isPrivileged = (role: string) =>
  role === 'COMPANY_ADMIN' || role === 'HR' || role === 'SUPER_ADMIN';

const listQuerySchema = z.object({
  monthYear: z.string().regex(MONTH_YEAR).optional(),
  employeeId: z.string().uuid().optional(),
});

const generateSchema = z.object({
  monthYear: z.string().regex(MONTH_YEAR, 'monthYear must be YYYY-MM'),
});

const upsertSchema = z.object({
  employeeId: z.string().uuid(),
  monthYear: z.string().regex(MONTH_YEAR, 'monthYear must be YYYY-MM'),
  basicSalary: z.number().nonnegative(),
  allowances: z.number().nonnegative().default(0),
  deductions: z.number().nonnegative().default(0),
});

const statusSchema = z.object({
  status: z.nativeEnum(PayrollStatus),
});

const getOwnEmployee = async (userId: string) =>
  prisma.employee.findUnique({ where: { userId }, select: { id: true } });

export const getPayrolls = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const query = listQuerySchema.parse(req.query);
  const where: Prisma.PayrollWhereInput = { companyId };

  if (isPrivileged(req.user!.role)) {
    if (query.employeeId) where.employeeId = query.employeeId;
  } else {
    const own = await getOwnEmployee(req.user!.userId);
    if (!own) return res.status(403).json({ error: 'No employee record for this user' });
    where.employeeId = own.id;
  }

  if (query.monthYear) where.monthYear = query.monthYear;

  const payrolls = await prisma.payroll.findMany({
    where,
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
    orderBy: [{ monthYear: 'desc' }, { createdAt: 'desc' }],
  });

  res.json(payrolls);
};

/**
 * Creates DRAFT payroll rows for every employee who does not yet have one for
 * the month, seeded from their salary. Existing rows are left untouched so
 * re-running after edits is safe.
 */
export const generatePayroll = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const { monthYear } = generateSchema.parse(req.body);

  const employees = await prisma.employee.findMany({
    where: { companyId },
    select: { id: true, salary: true },
  });

  const existing = await prisma.payroll.findMany({
    where: { companyId, monthYear },
    select: { employeeId: true },
  });
  const alreadyPaid = new Set(existing.map((row) => row.employeeId));

  const toCreate = employees
    .filter((employee) => !alreadyPaid.has(employee.id))
    .map((employee) => {
      const basicSalary = employee.salary ?? new Prisma.Decimal(0);
      return {
        companyId,
        employeeId: employee.id,
        monthYear,
        basicSalary,
        allowances: new Prisma.Decimal(0),
        deductions: new Prisma.Decimal(0),
        netSalary: basicSalary,
        status: PayrollStatus.DRAFT,
      };
    });

  if (toCreate.length > 0) {
    await prisma.payroll.createMany({ data: toCreate });
  }

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'GENERATE',
    entityType: 'Payroll',
    entityId: monthYear,
  });

  res.status(201).json({
    monthYear,
    created: toCreate.length,
    skipped: employees.length - toCreate.length,
  });
};

/** Create or adjust a single payslip. netSalary is always derived, never trusted. */
export const upsertPayroll = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const data = upsertSchema.parse(req.body);

  const employee = await prisma.employee.findFirst({
    where: { id: data.employeeId, companyId },
  });
  if (!employee) return res.status(404).json({ error: 'Employee not found in this company' });

  const existing = await prisma.payroll.findUnique({
    where: { employeeId_monthYear: { employeeId: data.employeeId, monthYear: data.monthYear } },
  });
  if (existing && existing.status === PayrollStatus.PAID) {
    return res.status(400).json({ error: 'Paid payroll cannot be modified' });
  }

  const netSalary = data.basicSalary + data.allowances - data.deductions;
  if (netSalary < 0) {
    return res.status(400).json({ error: 'Deductions exceed salary and allowances' });
  }

  const payroll = await prisma.payroll.upsert({
    where: { employeeId_monthYear: { employeeId: data.employeeId, monthYear: data.monthYear } },
    create: {
      companyId,
      employeeId: data.employeeId,
      monthYear: data.monthYear,
      basicSalary: data.basicSalary,
      allowances: data.allowances,
      deductions: data.deductions,
      netSalary,
    },
    update: {
      basicSalary: data.basicSalary,
      allowances: data.allowances,
      deductions: data.deductions,
      netSalary,
    },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'UPSERT',
    entityType: 'Payroll',
    entityId: payroll.id,
  });

  res.json(payroll);
};

/** Advances status. PAID is terminal: it cannot be walked back. */
export const updatePayrollStatus = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');
  const { status } = statusSchema.parse(req.body);

  const existing = await prisma.payroll.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Payroll record not found' });
  if (existing.status === PayrollStatus.PAID && status !== PayrollStatus.PAID) {
    return res.status(400).json({ error: 'Paid payroll cannot be reverted' });
  }

  const payroll = await prisma.payroll.update({
    where: { id },
    data: { status },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, empCode: true } },
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: `STATUS_${status}`,
    entityType: 'Payroll',
    entityId: id,
  });

  res.json(payroll);
};
