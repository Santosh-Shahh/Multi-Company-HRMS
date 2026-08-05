import { Badge } from '@/components/ui/badge';
import { titleCase } from '@/lib/format';

/** Maps every status enum in the app onto a badge colour. */
const VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info'> = {
  ACTIVE: 'success',
  INACTIVE: 'secondary',
  PRESENT: 'success',
  ABSENT: 'destructive',
  HALF_DAY: 'warning',
  LEAVE: 'info',
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'destructive',
  DRAFT: 'secondary',
  PROCESSED: 'info',
  PAID: 'success',
  APPLIED: 'secondary',
  INTERVIEWING: 'info',
  OFFERED: 'warning',
  HIRED: 'success',
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={VARIANTS[status] ?? 'outline'}>{titleCase(status)}</Badge>;
}
