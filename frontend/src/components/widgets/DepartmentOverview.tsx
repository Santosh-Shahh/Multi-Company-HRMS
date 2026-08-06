import type { DepartmentHealth } from '@/lib/mockData';

/** Per-department headcount, attendance, and open-role breakdown for the HR admin's dashboard. */
export function DepartmentOverview({ departments }: { departments: DepartmentHealth[] }) {
  const maxHeadcount = Math.max(...departments.map((d) => d.headcount));

  return (
    <div className="divide-y divide-border">
      {departments.map((dept) => (
        <div key={dept.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: dept.color }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium text-foreground">{dept.name}</p>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                {dept.headcount}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(dept.headcount / maxHeadcount) * 100}%`,
                  backgroundColor: dept.color,
                }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{dept.manager}</span>
              <span className="shrink-0">
                {dept.attendancePct.toFixed(1)}% attendance
                {dept.openPositions > 0 && ` · ${dept.openPositions} open`}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
