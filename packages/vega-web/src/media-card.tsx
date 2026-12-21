import type { ComponentProps, ReactNode } from "react"

import { cn } from "./layout-classes.js"

export function MediaCard({
  artwork,
  variant = "portrait",
  children,
  className,
  ...props
}: ComponentProps<"a"> & {
  artwork: ReactNode
  variant?: "portrait" | "landscape"
}) {
  return (
    <a className={cn("relative block min-w-0", className)} {...props}>
      <span data-artwork-frame="" className="block rounded-artwork">
        <span data-poster={variant}>{artwork}</span>
      </span>
      {children}
    </a>
  )
}
