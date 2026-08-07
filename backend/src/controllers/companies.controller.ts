import { Request, Response } from 'express';
import { z } from 'zod';
import { Status } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';

const createCompanySchema = z.object({
  name: z.string().min(1),
  domain: z.string().min(1),
  address: z.string().optional().nullable(),
});

const updateCompanySchema = z.object({
  name: z.string().min(1).optional(),
  domain: z.string().min(1).optional(),
  address: z.string().optional().nullable(),
  status: z.nativeEnum(Status).optional(),
});

export const getAllCompanies = async (req: Request, res: Response) => {
  const companies = await prisma.company.findMany({
    orderBy: { createdAt: 'desc' },
  });
  res.json(companies);
};

export const getCompanyById = async (req: Request, res: Response) => {
  const id = param(req, 'id');
  const company = await prisma.company.findUnique({
    where: { id },
  });
  if (!company) return res.status(404).json({ error: 'Company not found' });
  res.json(company);
};

export const createCompany = async (req: Request, res: Response) => {
  const { name, domain, address } = createCompanySchema.parse(req.body);
  const company = await prisma.company.create({
    data: { name, domain, address },
  });
  res.status(201).json(company);
};

export const updateCompany = async (req: Request, res: Response) => {
  const id = param(req, 'id');
  const { name, domain, address, status } = updateCompanySchema.parse(req.body);
  const company = await prisma.company.update({
    where: { id },
    data: { name, domain, address, status },
  });
  res.json(company);
};

export const deleteCompany = async (req: Request, res: Response) => {
  const id = param(req, 'id');
  await prisma.company.delete({ where: { id } });
  res.json({ message: 'Company deleted successfully' });
};
