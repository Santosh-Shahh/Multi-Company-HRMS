import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const login = async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email },
    include: { company: true },
  });

  if (!user || !user.isActive) {
    return res.status(401).json({ error: 'Invalid credentials or inactive account' });
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  if (!isValidPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { 
      userId: user.id, 
      role: user.role, 
      companyId: user.companyId 
    },
    process.env.JWT_SECRET || 'fallback_secret_do_not_use_in_prod',
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
      companyName: user.company?.name || null,
    },
  });
};

export const getMe = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      email: true,
      role: true,
      companyId: true,
      isActive: true,
      company: {
        select: {
          name: true,
          domain: true,
        }
      }
    }
  });
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user });
};
