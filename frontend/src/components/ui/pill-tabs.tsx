import { cn } from '@/lib/utils';

export interface PillTabOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Lightweight segmented control for in-page view switching (analytics tabs,
 * settings sections, activity filters). Not a Radix Tabs primitive — no
 * panel/keyboard-roving semantics — just the visual pattern already used by
 * GlobalActivityCenter, extracted so it isn't re-implemented per page.
 */
export function PillTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: PillTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            value === option.value
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/70'
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
