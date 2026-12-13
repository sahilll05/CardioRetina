import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 border whitespace-nowrap",
  {
    variants: {
      variant: {
        default:
          "border-[var(--ui-hairline)] bg-[var(--ui-raised)] text-[var(--ui-text)]",
        secondary:
          "border-[var(--ui-hairline)] bg-[var(--ui-sunken)] text-[var(--ui-text-secondary)]",
        accent:
          "border-[var(--ui-vermilion)]/35 bg-[var(--ui-vermilion)]/10 text-[var(--ui-accent-text)]",
        cool:
          "border-[var(--ui-venous)]/35 bg-[var(--ui-venous)]/10 text-[var(--ui-venous)]",
        ok:
          "border-[var(--ui-verdigris-fill)]/35 bg-[var(--ui-verdigris-fill)]/10 text-[var(--ui-verdigris)]",
        warning:
          "border-[var(--ui-amber-fill)]/40 bg-[var(--ui-amber-fill)]/10 text-[var(--ui-amber)]",
        destructive:
          "border-[var(--ui-signal-fill)]/40 bg-[var(--ui-signal-fill)]/12 text-[var(--ui-signal)]",
        outline:
          "border-[var(--ui-hairline-strong)] bg-transparent text-[var(--ui-text-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  pulseDot?: boolean
}

function Badge({ className, variant, pulseDot = false, children, ...props }: BadgeProps) {
  const dotColor =
    variant === 'destructive'
      ? 'bg-[var(--ui-signal-fill)]'
      : variant === 'ok'
      ? 'bg-[var(--ui-verdigris-fill)]'
      : variant === 'warning'
      ? 'bg-[var(--ui-amber-fill)]'
      : variant === 'cool'
      ? 'bg-[var(--ui-venous)]'
      : 'bg-[var(--ui-vermilion)]';

  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {pulseDot && (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span
            className={cn(
              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
              dotColor
            )}
          />
          <span className={cn("relative inline-flex rounded-full h-2 w-2", dotColor)} />
        </span>
      )}
      <span>{children}</span>
    </div>
  )
}

export { Badge, badgeVariants }
