import { Cake } from 'lucide-react';
import type { Birthday } from '@/lib/mockData';
import { cn } from '@/lib/utils';

export function UpcomingBirthdays({ birthdays }: { birthdays: Birthday[] }) {
  return (
    <ul className="space-y-3">
      {birthdays.map((person) => (
        <li key={person.id} className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-series-5/20 to-series-5/5 text-xs font-semibold text-series-5">
            {person.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
            <p className="truncate text-xs text-muted-foreground">{person.role} · {person.company}</p>
          </div>
          <span
            className={cn(
              'flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
              person.isToday ? 'bg-series-5/10 text-series-5' : 'text-muted-foreground'
            )}
          >
            {person.isToday && <Cake className="h-3 w-3" />}
            {person.date}
          </span>
        </li>
      ))}
    </ul>
  );
}
