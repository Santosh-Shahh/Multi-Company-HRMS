import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';

const isPrivileged = (role: string) =>
  role === 'COMPANY_ADMIN' || role === 'HR' || role === 'SUPER_ADMIN';

// Only roles a creator is allowed to grant, keyed by the creator's own role.
// HR cannot create COMPANY_ADMIN or SUPER_ADMIN accounts; only COMPANY_ADMIN
// can create HR. SUPER_ADMIN is never assignable through this endpoint.
const ASSIGNABLE_ROLES: Record<string, Role[]> = {
  HR: [Role.EMPLOYEE],
  COMPANY_ADMIN: [Role.EMPLOYEE, Role.HR],
  SUPER_ADMIN: [Role.EMPLOYEE, Role.HR, Role.COMPANY_ADMIN],
};

const stripSalary = <T extends { salary: unknown }>(employee: T, canSeeSalary: boolean) => {
  if (canSeeSalary) return employee;
  const { salary, ...rest } = employee;
  return rest;
};

const createEmployeeSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.nativeEnum(Role).optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  empCode: z.string().min(1),
  departmentId: z.string().uuid().optional().nullable(),
  designation: z.string().optional().nullable(),
  dateOfJoining: z.string().optional().nullable(),
  salary: z.number().nonnegative().optional(),
});

const updateEmployeeSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  empCode: z.string().min(1).optional(),
  departmentId: z.string().uuid().optional().nullable(),
  designation: z.string().optional().nullable(),
  dateOfJoining: z.string().optional().nullable(),
  salary: z.number().nonnegative().optional(),
  isActive: z.boolean().optional(),
});

export const getEmployees = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });
  const employees = await prisma.employee.findMany({
    where: { companyId },
    include: {
      user: { select: { email: true, role: true, isActive: true } },
      department: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  const canSeeSalary = isPrivileged(req.user!.role);
  res.json(employees.map((e) => stripSalary(e, canSeeSalary)));
};

export const getEmployeeById = async (req: Request, res: Response) => {
  const id = param(req, 'id');
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const employee = await prisma.employee.findFirst({
    where: { id, companyId },
    include: {
      user: { select: { email: true, role: true, isActive: true } },
      department: true,
    },
  });

  if (!employee) return res.status(404).json({ error: 'Employee not found' });
  const canSeeSalary = isPrivileged(req.user!.role);
  res.json(stripSalary(employee, canSeeSalary));
};

export const createEmployee = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });
  const {
    email, password, role,
    firstName, lastName, empCode,
    departmentId, designation, dateOfJoining, salary
  } = createEmployeeSchema.parse(req.body);

  const requestedRole = role || Role.EMPLOYEE;
  const allowedRoles = ASSIGNABLE_ROLES[req.user!.role] ?? [];
  if (!allowedRoles.includes(requestedRole)) {
    return res.status(403).json({ error: `You are not permitted to create a user with role ${requestedRole}` });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const newEmployee = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: requestedRole,
        companyId,
      },
    });

    const employee = await tx.employee.create({
      data: {
        userId: user.id,
        companyId,
        firstName,
        lastName,
        empCode,
        departmentId,
        designation,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : null,
        salary: salary || 0,
      },
      include: {
        user: { select: { email: true, role: true, isActive: true } },
      },
    });

    return employee;
  });

  res.status(201).json(newEmployee);
};

export const updateEmployee = async (req: Request, res: Response) => {
  const id = param(req, 'id');
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });
  const {
    firstName, lastName, empCode,
    departmentId, designation, dateOfJoining, salary,
    isActive
  } = updateEmployeeSchema.parse(req.body);

  const employee = await prisma.employee.findFirst({
    where: { id, companyId }
  });

  if (!employee) return res.status(404).json({ error: 'Employee not found' });

  const updatedEmployee = await prisma.$transaction(async (tx) => {
    if (isActive !== undefined) {
      await tx.user.update({
        where: { id: employee.userId },
        data: { isActive },
      });
    }

    return tx.employee.update({
      where: { id },
      data: {
        firstName,
        lastName,
        empCode,
        departmentId,
        designation,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : undefined,
        salary,
      },
      include: {
        user: { select: { email: true, role: true, isActive: true } },
      },
    });
  });

  res.json(updatedEmployee);
};
