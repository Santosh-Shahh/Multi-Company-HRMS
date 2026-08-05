import { useState } from 'react';
import type { MockCompany } from '@/lib/mockData';

const SERIES_COLORS = [
  'hsl(var(--series-1))',
  'hsl(var(--series-2))',
  'hsl(var(--series-3))',
  'hsl(var(--series-4))',
  'hsl(var(--series-5))',
  'hsl(var(--series-7))',
];

export function CompanyDistributionChart({ companies }: { companies: MockCompany[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const sorted = [...companies].sort((a, b) => b.employees - a.employees);
  const max = Math.max(...sorted.map((c) => c.employees));
  const total = sorted.reduce((sum, c) => sum + c.employees, 0);

  return (
    <div className="space-y-3">
      {sorted.map((company, i) => {
        const pct = (company.employees / max) * 100;
        const share = ((company.employees / total) * 100).toFixed(1);
        const color = SERIES_COLORS[i % SERIES_COLORS.length]!;
        const isHovered = hovered === company.id;

        return (
          <div
            key={company.id}
            className="group"
            onPointerEnter={() => setHovered(company.id)}
            onPointerLeave={() => setHovered(null)}
          >
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">{company.name}</span>
              <span className="tabular-nums text-muted-foreground">
                <span className="font-semibold text-foreground">{company.employees}</span> · {share}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-[width,opacity] duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: color,
                  opacity: isHovered ? 1 : 0.85,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
