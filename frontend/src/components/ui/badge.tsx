import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:     "border-transparent bg-primary text-primary-foreground shadow-sm",
        secondary:   "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400",
        outline:     "border-border text-foreground bg-transparent",
        // Semantic status variants
        success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        warning: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        info:    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
        neutral: "border-slate-300/40 bg-slate-100/80 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
        // Role accent variants — keyed to CSS series tokens so they auto-shift with theme
        purple:  "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400",
        blue:    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
        emerald: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        amber:   "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        rose:    "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400",
        indigo:  "border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
        teal:    "border-teal-500/20 bg-teal-500/10 text-teal-700 dark:text-teal-400",
        pink:    "border-pink-500/20 bg-pink-500/10 text-pink-700 dark:text-pink-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
