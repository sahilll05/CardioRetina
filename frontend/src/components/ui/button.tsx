import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-medium transition-all duration-200 ease-instrument focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-vermilion)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ui-canvas)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "btn-vermilion",
        vermilion:
          "btn-vermilion",
        destructive:
          "bg-[var(--ui-signal-fill)] text-[#FBF8F1] hover:brightness-110 active:translate-y-px",
        outline:
          "border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text)] hover:border-[var(--ui-hairline-strong)] hover:bg-[var(--ui-raised)] active:translate-y-px",
        secondary:
          "border border-[var(--ui-hairline)] bg-[var(--ui-raised)] text-[var(--ui-text)] hover:border-[var(--ui-hairline-strong)] active:translate-y-px",
        ghost:
          "text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] hover:bg-[var(--ui-raised)] active:translate-y-px",
        link:
          "text-[var(--ui-accent-text)] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-[44px] sm:min-h-[38px] px-4 py-2",
        sm: "min-h-[36px] sm:min-h-[32px] rounded-control px-3 text-xs",
        lg: "min-h-[46px] rounded-control px-6 text-sm",
        icon: "h-10 w-10 sm:h-9 sm:w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
