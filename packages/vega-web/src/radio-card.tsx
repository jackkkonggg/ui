"use client"

import type { ComponentProps } from "react"
import { Radio } from "@ui-sdk/react/radio"

import { cn } from "./layout-classes.js"
import { Toggle } from "./toggle.js"

const card =
  "vega-press pointer-coarse:min-h-11 flex min-h-9.5 min-w-0 w-full items-center justify-center rounded-md border border-input bg-transparent px-2 py-1 text-center text-sm font-medium text-foreground/80 outline-none transition-colors hover:border-ring hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50 aria-checked:border-foreground aria-checked:bg-foreground aria-checked:text-background aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background enabled:aria-pressed:hover:bg-foreground"

/** Use inside RadioGroup. Selection changes the fill and keeps the border in place. */
export function RadioCard({
  className,
  ...props
}: ComponentProps<typeof Radio>) {
  return (
    <Radio data-slot="radio-card" className={cn(card, className)} {...props} />
  )
}

export function ToggleCard({
  className,
  ...props
}: ComponentProps<typeof Toggle>) {
  return (
    <Toggle
      data-slot="toggle-card"
      className={cn(card, className)}
      {...props}
    />
  )
}
