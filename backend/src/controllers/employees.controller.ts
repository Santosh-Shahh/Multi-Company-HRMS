import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';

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
  res.json(employees);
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
  res.json(employee);
};

export const createEmployee = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });
  const {
    email, password, role, 
    firstName, lastName, empCode, 
    departmentId, designation, dateOfJoining, salary 
  } = req.body;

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
        role: role || Role.EMPLOYEE,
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
  } = req.body;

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
