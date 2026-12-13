import * as React from "react"
import { cn } from "@/lib/utils"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  cropMarks?: boolean
  interactive?: boolean
}

/**
 * CardioRetina Telemetry Panel
 * Uses a subtle surgical-emerald top accent rule rather than generic corner crop-marks,
 * keeping CardioRetina visually distinct as an ophthalmic medical workstation.
 */
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, cropMarks = false, interactive = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative rounded-card border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text)] overflow-hidden",
        interactive &&
          "transition-transform duration-200 ease-instrument hover:-translate-y-0.5 hover:border-[var(--ui-hairline-strong)]",
        className
      )}
      {...props}
    >
      {cropMarks && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--ui-vermilion)] via-[var(--ui-saffron)] to-transparent opacity-80"
        />
      )}
      {children}
    </div>
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-5 border-b border-[var(--ui-hairline)]", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("font-serif text-base font-semibold leading-tight tracking-tight text-[var(--ui-text)]", className)}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-xs text-[var(--ui-text-muted)]", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-5 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
