import { Check, X } from 'lucide-react';
import type { LeaveRequest } from '@/lib/mockData';
import { Button } from '@/components/ui/button';

const TYPE_COLOR: Record<LeaveRequest['type'], string> = {
  Annual: 'bg-series-1/10 text-series-1',
  Sick: 'bg-status-serious/10 text-status-serious',
  Casual: 'bg-series-4/10 text-series-4',
  Maternity: 'bg-series-5/10 text-series-5',
  Emergency: 'bg-status-critical/10 text-status-critical',
};

export function PendingApprovals({ items }: { items: LeaveRequest[] }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {item.employeeInitials}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="truncate text-sm font-medium text-foreground">{item.employeeName}</p>
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_COLOR[item.type]}`}>
                {item.type}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {item.dates} · {item.days} day{item.days !== 1 ? 's' : ''} · {item.reason}
            </p>
            <p className="text-[11px] text-muted-foreground/70">{item.company} · {item.submittedAgo}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button size="icon" variant="outline" className="h-7 w-7 border-status-good/30 text-status-good hover:bg-status-good/10 hover:text-status-good">
              <Check className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon" variant="outline" className="h-7 w-7 border-status-critical/30 text-status-critical hover:bg-status-critical/10 hover:text-status-critical">
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
