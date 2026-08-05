import { useState } from 'react';
import type { ActivityItem } from '@/lib/mockData';
import { ACTIVITY_ICONS, ACTIVITY_ICON_STYLES, ACTIVITY_LABELS } from '@/components/widgets/ActivityFeed';
import { cn } from '@/lib/utils';

const FILTER_KINDS: ActivityItem['kind'][] = ['hire', 'leave', 'payroll', 'exit', 'company'];

export function GlobalActivityCenter({ items }: { items: ActivityItem[] }) {
  const [activeFilter, setActiveFilter] = useState<ActivityItem['kind'] | 'all'>('all');

  const filtered = activeFilter === 'all' ? items : items.filter((item) => item.kind === activeFilter);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-foreground">Global activity center</h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveFilter('all')}
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
              activeFilter === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/70'
            )}
          >
            All
          </button>
          {FILTER_KINDS.map((kind) => (
            <button
              key={kind}
              onClick={() => setActiveFilter(kind)}
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                activeFilter === kind
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70'
              )}
            >
              {ACTIVITY_LABELS[kind]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No activity for this filter yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {filtered.map((item) => {
            const Icon = ACTIVITY_ICONS[item.kind];
            return (
              <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', ACTIVITY_ICON_STYLES[item.kind])}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">
                    <span className="font-medium">{item.actor}</span>{' '}
                    <span className="text-muted-foreground">{item.action}</span>{' '}
                    <span className="font-medium">{item.target}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{item.company}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{item.timestamp}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
