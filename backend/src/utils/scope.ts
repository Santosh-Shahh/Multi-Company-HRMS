import { Request } from 'express';

/**
 * Resolves which company a request operates on.
 *
 * Regular users are locked to the company in their token. A SUPER_ADMIN has no
 * company of their own, so they must name one via `?companyId=` to use
 * company-scoped endpoints. Returns null when a super admin omits it, which
 * callers surface as a 400 rather than silently querying across all tenants.
 */
export const resolveCompanyId = (req: Request): string | null => {
  if (req.user!.role === 'SUPER_ADMIN') {
    const query = req.query.companyId;
    if (typeof query === 'string' && query.length > 0) return query;
    return null;
  }
  return req.user!.companyId;
};
