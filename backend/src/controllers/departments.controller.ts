import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';
import { logAudit } from '../utils/audit';

const createSchema = z.object({
  name: z.string().min(1),
  managerId: z.string().uuid().nullish(),
});

const updateSchema = createSchema.partial();

export const getDepartments = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const departments = await prisma.department.findMany({
    where: { companyId },
    include: {
      manager: { select: { id: true, firstName: true, lastName: true } },
      _count: { select: { employees: true } },
    },
    orderBy: { name: 'asc' },
  });

  res.json(departments);
};

export const createDepartment = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const data = createSchema.parse(req.body);

  // A manager must be an employee of the same company.
  if (data.managerId) {
    const manager = await prisma.employee.findFirst({
      where: { id: data.managerId, companyId },
    });
    if (!manager) return res.status(400).json({ error: 'Manager not found in this company' });
  }

  const department = await prisma.department.create({
    data: {
      companyId,
      name: data.name,
      managerId: data.managerId ?? null,
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'CREATE',
    entityType: 'Department',
    entityId: department.id,
  });

  res.status(201).json(department);
};

export const updateDepartment = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');
  const data = updateSchema.parse(req.body);

  const existing = await prisma.department.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Department not found' });

  if (data.managerId) {
    const manager = await prisma.employee.findFirst({
      where: { id: data.managerId, companyId },
    });
    if (!manager) return res.status(400).json({ error: 'Manager not found in this company' });
  }

  const department = await prisma.department.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.managerId !== undefined && { managerId: data.managerId ?? null }),
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'UPDATE',
    entityType: 'Department',
    entityId: id,
  });

  res.json(department);
};

export const deleteDepartment = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');

  const existing = await prisma.department.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Department not found' });

  // Employees keep their record; the schema sets their departmentId to null.
  await prisma.department.delete({ where: { id } });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'DELETE',
    entityType: 'Department',
    entityId: id,
  });

  res.json({ message: 'Department deleted successfully' });
};
