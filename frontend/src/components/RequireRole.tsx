import type { ReactNode } from 'react';
import { useAuth, type UserRole } from '@/store/auth';

/**
 * Hides a route from roles that the API would reject anyway. This is a UX
 * guard, not a security boundary — the server enforces the same rules.
 */
export default function RequireRole({
  roles,
  children,
}: {
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        You do not have access to this page.
      </div>
    );
  }

  return <>{children}</>;
}
