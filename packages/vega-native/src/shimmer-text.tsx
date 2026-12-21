import React from "react"
import type { TypeRole } from "@jackkkonggg/vega-tokens"

import { Text, usePalette } from "./foundations"

type ShimmerTextProps = {
  children: string
  color?: string
  type?: TypeRole
  fontSize?: number
  accessible?: boolean
}

export function ShimmerText({
  children,
  color,
  type = "body-sm",
  fontSize,
  accessible = true,
}: ShimmerTextProps) {
  const p = usePalette()
  return (
    <Text
      type={type}
      accessible={accessible}
      numberOfLines={1}
      style={{
        maxWidth: "100%",
        flexShrink: 1,
        color: color ?? p["muted-foreground"],
        ...(fontSize !== undefined && { fontSize }),
      }}
    >
      {children}
    </Text>
  )
}
