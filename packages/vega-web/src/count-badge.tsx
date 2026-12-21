import type { ComponentProps } from "react"

import { Badge } from "./badge.js"
import { cn } from "./layout-classes.js"

/** The surrounding link or tab owns the slot, including while the count is absent. */
export function CountBadge({
  className,
  ...props
}: ComponentProps<typeof Badge>) {
  const single =
    (typeof props.children === "string" ||
      typeof props.children === "number") &&
    /^\d$/.test(String(props.children))
  return (
    <Badge
      className={cn(
        "h-4 min-w-4 rounded-full border-0 px-1 py-0 font-mono text-[10px] leading-4 tabular-nums",
        single && "w-4 px-0",
        className
      )}
      {...props}
    />
  )
}
