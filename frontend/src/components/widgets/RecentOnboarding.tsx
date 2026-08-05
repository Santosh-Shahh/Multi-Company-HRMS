import type { MockCompany } from '@/lib/mockData';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

export function RecentOnboarding({ companies }: { companies: MockCompany[] }) {
  return (
    <div className="space-y-3">
      {companies.map(c => (
        <div key={c.id} className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-4 hover:bg-muted/40 transition-colors">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-series-7/10 text-series-7 text-xs font-bold">
            {c.logoInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{c.name}</span>
              <Badge variant={c.status === 'ACTIVE' ? 'success' : 'info'} className="text-[10px]">
                {c.status === 'ONBOARDING' ? 'Setting Up' : 'Live'}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">{c.industry} · {c.employees} employees · {c.plan} Plan</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {c.onboardedDate}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
