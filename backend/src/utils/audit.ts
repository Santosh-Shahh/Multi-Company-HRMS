import { prisma } from './prisma';

/**
 * Records an audit trail entry. Never throws: a failed audit write must not
 * roll back or fail the business operation that triggered it.
 */
export const logAudit = async (params: {
  companyId?: string | null;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
}) => {
  try {
    await prisma.auditLog.create({
      data: {
        companyId: params.companyId ?? null,
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};
