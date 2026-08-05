import { CalendarDays } from 'lucide-react';
import type { Holiday } from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';

export function HolidayCalendar({ holidays }: { holidays: Holiday[] }) {
  return (
    <div className="space-y-3">
      {holidays.map(h => (
        <div key={h.id} className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-3 hover:bg-muted/40 transition-colors">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-series-4/10">
            <CalendarDays className="h-4 w-4 text-series-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-sm font-semibold text-foreground">{h.name}</span>
            <p className="text-xs text-muted-foreground">{h.date}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant={h.type === 'Public' ? 'info' : 'purple'} className="text-[10px]">
              {h.type}
            </Badge>
            <span className="text-[11px] text-muted-foreground">
              {h.daysAway === 0 ? 'Today' : `In ${h.daysAway}d`}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
