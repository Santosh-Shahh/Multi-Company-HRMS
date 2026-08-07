import { cn } from '@/lib/utils';

interface ProgressRingProps {
  value: number;   // 0–100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
  className?: string;
  animate?: boolean;
}

export function ProgressRing({
  value,
  size = 80,
  strokeWidth = 8,
  color = 'hsl(158 64% 38%)',
  trackColor = 'hsl(150 15% 90%)',
  label,
  sublabel,
  className,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className={cn('relative inline-flex flex-col items-center gap-1', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
          />
        </svg>
        {(label || sublabel) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {label && (
              <span className="text-sm font-bold text-foreground leading-none">{label}</span>
            )}
            {sublabel && (
              <span className="text-[10px] text-muted-foreground mt-0.5">{sublabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
