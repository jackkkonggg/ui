"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { AnimatedContent } from "@/registry/bases/ui-sdk/ui/animated-size"

const toggleVariants = cva(
  "cn-toggle vega-press group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none focus-visible:ring-[3px] enabled:not-aria-disabled:hover:bg-muted disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 pointer-coarse:min-h-12 pointer-coarse:min-w-12 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-toggle-variant-default",
        outline: "cn-toggle-variant-outline",
      },
      size: {
        default: "cn-toggle-size-default",
        sm: "cn-toggle-size-sm",
        lg: "cn-toggle-size-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  children,
  layout = "fit",
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive> &
  VariantProps<typeof toggleVariants> & { layout?: "fit" | "fill" }) {
  return (
    <TogglePrimitive
      className={cn(
        toggleVariants({ variant, size }),
        layout === "fill" && "w-full",
        className
      )}
      {...props}
    >
      {layout === "fill"
        ? children
        : (state) => (
            <AnimatedContent>
              {typeof children === "function" ? children(state) : children}
            </AnimatedContent>
          )}
    </TogglePrimitive>
  )
}

export { Toggle, toggleVariants }
