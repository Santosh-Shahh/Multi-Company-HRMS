import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        success: "border-transparent bg-status-good/10 text-status-good",
        warning: "border-transparent bg-status-warning/15 text-amber-700 dark:text-status-warning",
        info: "border-transparent bg-series-1/10 text-series-1",
        // Role-specific accent variants — named for where they're used (purple ~ Super
        // Admin accent, blue ~ Company Admin accent, emerald ~ Employee accent), backed
        // by the same series-* tokens as everything else so they stay in sync with theme
        // changes instead of hardcoding a separate Tailwind color family.
        purple: "border-transparent bg-series-7/10 text-series-7",
        blue: "border-transparent bg-series-1/10 text-series-1",
        emerald: "border-transparent bg-series-3/10 text-series-3",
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
