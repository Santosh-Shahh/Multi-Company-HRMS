import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  dayNum: number;
  status: 'present' | 'absent' | 'leave' | 'late' | 'weekend' | 'holiday';
  hours?: number;
  checkIn?: string;
  checkOut?: string;
}

interface AttendanceHeatmapProps {
  days: HeatmapDay[];
  monthName?: string;
}

const STATUS_COLORS: Record<HeatmapDay['status'], string> = {
  present: 'bg-emerald-500 text-white',
  late: 'bg-amber-500 text-white',
  leave: 'bg-blue-500 text-white',
  absent: 'bg-rose-500 text-white',
  holiday: 'bg-purple-500 text-white',
  weekend: 'bg-muted/40 text-muted-foreground/50 border border-dashed border-border',
};

const STATUS_LABELS: Record<HeatmapDay['status'], string> = {
  present: 'Present (On Time)',
  late: 'Present (Late Check-in)',
  leave: 'On Leave',
  absent: 'Absent',
  holiday: 'Public Holiday',
  weekend: 'Weekend',
};

export function AttendanceHeatmap({ days, monthName = 'August 2026' }: AttendanceHeatmapProps) {
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground uppercase tracking-wider">{monthName}</span>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Present</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-amber-500" /> Late</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-blue-500" /> Leave</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-rose-500" /> Absent</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {weekDays.map((d) => (
            <span key={d} className="text-[10px] font-semibold text-muted-foreground uppercase py-1">
              {d}
            </span>
          ))}
          {days.map((day) => (
            <Tooltip key={day.date}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    'flex h-9 w-full flex-col items-center justify-center rounded-lg text-xs font-semibold transition-all duration-150 hover:scale-105 cursor-pointer shadow-elevation-low',
                    STATUS_COLORS[day.status]
                  )}
                >
                  <span>{day.dayNum}</span>
                  {day.hours && day.status !== 'weekend' && (
                    <span className="text-[9px] opacity-80 leading-none">{day.hours}h</span>
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs space-y-1 p-2.5">
                <p className="font-semibold">{day.date}</p>
                <p className="text-muted-foreground">{STATUS_LABELS[day.status]}</p>
                {day.checkIn && <p className="text-[11px]">In: <span className="font-medium text-foreground">{day.checkIn}</span></p>}
                {day.checkOut && <p className="text-[11px]">Out: <span className="font-medium text-foreground">{day.checkOut}</span></p>}
                {day.hours && <p className="text-[11px]">Total: <span className="font-medium text-foreground">{day.hours} hrs</span></p>}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
