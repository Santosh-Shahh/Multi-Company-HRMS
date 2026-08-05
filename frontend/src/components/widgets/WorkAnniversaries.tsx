import { Award } from 'lucide-react';
import type { WorkAnniversary } from '@/lib/mockData';

const YEAR_COLORS = ['bg-series-4/10 text-series-4', 'bg-series-7/10 text-series-7', 'bg-series-1/10 text-series-1'];

export function WorkAnniversaries({ anniversaries }: { anniversaries: WorkAnniversary[] }) {
  return (
    <div className="space-y-3">
      {anniversaries.map((a, i) => (
        <div key={a.id} className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {a.initials}
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-sm font-semibold text-foreground">{a.name}</span>
            <p className="text-xs text-muted-foreground">{a.role} · {a.company}</p>
          </div>
          <div className={`flex items-center gap-1 rounded-lg px-2 py-1 ${YEAR_COLORS[i % 3]}`}>
            <Award className="h-3.5 w-3.5" />
            <span className="text-xs font-bold">{a.years}y</span>
          </div>
        </div>
      ))}
    </div>
  );
}
