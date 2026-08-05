import type { UpcomingInterview } from '@/lib/mockData';

const TYPE_STYLE: Record<UpcomingInterview['type'], string> = {
  Technical: 'bg-series-1/10 text-series-1',
  HR: 'bg-series-3/10 text-series-3',
  'Culture Fit': 'bg-series-4/10 text-series-4',
  Final: 'bg-series-2/10 text-series-2',
};

export function UpcomingInterviews({ interviews }: { interviews: UpcomingInterview[] }) {
  return (
    <div className="space-y-3">
      {interviews.map(iv => (
        <div key={iv.id} className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-3.5 hover:bg-muted/40 transition-colors">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {iv.candidateInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-foreground">{iv.candidateName}</span>
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${TYPE_STYLE[iv.type]}`}>
                {iv.type}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{iv.role} · with {iv.interviewer}</span>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-xs font-semibold text-foreground">{iv.time}</div>
            <div className="text-[11px] text-muted-foreground">{iv.date}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
