import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 sm:h-9 w-full rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] px-3 py-1 text-sm text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:border-[var(--ui-hairline-strong)] focus-visible:ring-2 focus-visible:ring-[var(--ui-vermilion)]/40 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
