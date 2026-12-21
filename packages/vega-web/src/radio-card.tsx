"use client"

import type { ComponentProps } from "react"
import { Radio } from "@ui-sdk/react/radio"

import { AnimatedContent } from "./animated-size.js"
import { cn } from "./layout-classes.js"
import { Toggle } from "./toggle.js"

type CardLayout = { layout?: "fit" | "fill" }

const card =
  "vega-press pointer-coarse:min-h-12 flex min-h-10 min-w-0 items-center justify-center rounded-md border border-input bg-transparent px-2 py-1 text-center text-sm font-medium text-foreground/80 outline-none transition-colors hover:border-ring hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50 aria-checked:border-foreground aria-checked:bg-foreground aria-checked:text-background aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background enabled:aria-pressed:hover:bg-foreground"

/** Use inside RadioGroup. Selection changes the fill and keeps the border in place. */
export function RadioCard({
  children,
  className,
  layout = "fill",
  ...props
}: ComponentProps<typeof Radio> & CardLayout) {
  return (
    <Radio
      data-slot="radio-card"
      className={cn(
        card,
        layout === "fit" ? "w-fit gap-2 px-4" : "w-full",
        className
      )}
      {...props}
    >
      {layout === "fit"
        ? (state) => (
            <AnimatedContent>
              {typeof children === "function" ? children(state) : children}
            </AnimatedContent>
          )
        : children}
    </Radio>
  )
}

export function ToggleCard({
  className,
  layout = "fill",
  ...props
}: ComponentProps<typeof Toggle> & CardLayout) {
  return (
    <Toggle
      data-slot="toggle-card"
      layout={layout}
      className={cn(
        card,
        layout === "fit" ? "w-fit gap-2 px-4" : "w-full",
        className
      )}
      {...props}
    />
  )
}
