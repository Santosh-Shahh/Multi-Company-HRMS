import type { NewHire } from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';

export function NewHires({ hires }: { hires: NewHire[] }) {
  return (
    <ul className="space-y-3">
      {hires.map((hire) => (
        <li key={hire.id} className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-series-3/20 to-series-3/5 text-xs font-semibold text-series-3">
            {hire.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{hire.name}</p>
            <p className="truncate text-xs text-muted-foreground">{hire.role} · {hire.company}</p>
          </div>
          <Badge variant="success" className="shrink-0 text-[10px]">{hire.startDate}</Badge>
        </li>
      ))}
    </ul>
  );
}
