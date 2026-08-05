import { Request, Response } from 'express';
import { z } from 'zod';
import { CandidateStatus, Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { param } from '../utils/params';
import { resolveCompanyId } from '../utils/scope';
import { logAudit } from '../utils/audit';

const createSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  jobTitle: z.string().min(1),
  status: z.nativeEnum(CandidateStatus).optional(),
  resumeUrl: z.string().url().nullish(),
});

const updateSchema = createSchema.partial();

const listQuerySchema = z.object({
  status: z.nativeEnum(CandidateStatus).optional(),
  search: z.string().optional(),
});

export const getCandidates = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const query = listQuerySchema.parse(req.query);
  const where: Prisma.CandidateWhereInput = { companyId };

  if (query.status) where.status = query.status;
  if (query.search) {
    where.OR = [
      { firstName: { contains: query.search, mode: 'insensitive' } },
      { lastName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { jobTitle: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const candidates = await prisma.candidate.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  res.json(candidates);
};

export const createCandidate = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const data = createSchema.parse(req.body);

  const candidate = await prisma.candidate.create({
    data: {
      companyId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      jobTitle: data.jobTitle,
      status: data.status ?? CandidateStatus.APPLIED,
      resumeUrl: data.resumeUrl ?? null,
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'CREATE',
    entityType: 'Candidate',
    entityId: candidate.id,
  });

  res.status(201).json(candidate);
};

export const updateCandidate = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');
  const data = updateSchema.parse(req.body);

  const existing = await prisma.candidate.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Candidate not found' });

  const candidate = await prisma.candidate.update({
    where: { id },
    data: {
      ...(data.firstName !== undefined && { firstName: data.firstName }),
      ...(data.lastName !== undefined && { lastName: data.lastName }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.jobTitle !== undefined && { jobTitle: data.jobTitle }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.resumeUrl !== undefined && { resumeUrl: data.resumeUrl ?? null }),
    },
  });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'UPDATE',
    entityType: 'Candidate',
    entityId: id,
  });

  res.json(candidate);
};

export const deleteCandidate = async (req: Request, res: Response) => {
  const companyId = resolveCompanyId(req);
  if (!companyId) return res.status(400).json({ error: 'companyId is required' });

  const id = param(req, 'id');

  const existing = await prisma.candidate.findFirst({ where: { id, companyId } });
  if (!existing) return res.status(404).json({ error: 'Candidate not found' });

  await prisma.candidate.delete({ where: { id } });

  await logAudit({
    companyId,
    userId: req.user!.userId,
    action: 'DELETE',
    entityType: 'Candidate',
    entityId: id,
  });

  res.json({ message: 'Candidate deleted successfully' });
};
