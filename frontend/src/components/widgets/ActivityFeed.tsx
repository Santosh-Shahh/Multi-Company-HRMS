import { UserPlus, CalendarCheck, Wallet, Network, UserSearch, UserMinus, Building2 } from 'lucide-react';
import type { ActivityItem } from '@/lib/mockData';
import { cn } from '@/lib/utils';

export const ACTIVITY_ICONS: Record<ActivityItem['kind'], typeof UserPlus> = {
  hire: UserPlus,
  leave: CalendarCheck,
  payroll: Wallet,
  department: Network,
  candidate: UserSearch,
  exit: UserMinus,
  company: Building2,
};

export const ACTIVITY_ICON_STYLES: Record<ActivityItem['kind'], string> = {
  hire: 'bg-series-3/10 text-series-3',
  leave: 'bg-series-4/10 text-series-4',
  payroll: 'bg-series-1/10 text-series-1',
  department: 'bg-series-7/10 text-series-7',
  candidate: 'bg-series-5/10 text-series-5',
  exit: 'bg-status-critical/10 text-status-critical',
  company: 'bg-series-2/10 text-series-2',
};

export const ACTIVITY_LABELS: Record<ActivityItem['kind'], string> = {
  hire: 'New hires',
  leave: 'Leave approvals',
  payroll: 'Payroll processing',
  department: 'Departments',
  candidate: 'Recruitment',
  exit: 'Employee exits',
  company: 'Company creation',
};

const ICONS = ACTIVITY_ICONS;
const ICON_STYLES = ACTIVITY_ICON_STYLES;

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item, i) => {
        const Icon = ICONS[item.kind];
        return (
          <li key={item.id} className="relative flex gap-3">
            {i !== items.length - 1 && (
              <span className="absolute left-[15px] top-8 h-[calc(100%-4px)] w-px bg-border" />
            )}
            <span className={cn('relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', ICON_STYLES[item.kind])}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1 pb-0.5">
              <p className="text-sm leading-snug text-foreground">
                <span className="font-medium">{item.actor}</span>{' '}
                <span className="text-muted-foreground">{item.action}</span>{' '}
                <span className="font-medium">{item.target}</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.company} · {item.timestamp}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
