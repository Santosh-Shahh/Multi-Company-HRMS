import { useState } from 'react';
import type { HiringStage } from '@/lib/mockData';

export function HiringFunnelChart({ stages }: { stages: HiringStage[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = stages[0]?.count ?? 1;

  return (
    <div className="space-y-2.5">
      {stages.map((stage, i) => {
        const pct = (stage.count / max) * 100;
        const prevCount = i > 0 ? stages[i - 1]!.count : stage.count;
        const conversion = i > 0 ? ((stage.count / prevCount) * 100).toFixed(0) : null;

        return (
          <div
            key={stage.stage}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(null)}
          >
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">{stage.stage}</span>
              <span className="flex items-center gap-1.5 tabular-nums">
                <span className="font-semibold text-foreground">{stage.count}</span>
                {conversion && <span className="text-muted-foreground">({conversion}%)</span>}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-series-1 transition-[width,opacity] duration-300"
                style={{ width: `${pct}%`, opacity: hovered === i ? 1 : 0.85 }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
