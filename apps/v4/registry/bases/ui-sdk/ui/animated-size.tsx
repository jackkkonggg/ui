"use client"

import type * as React from "react"
import { cn } from "cn"

type SizeAxis = "width" | "height" | "both"

function observeSize(axis: SizeAxis) {
  return (face: HTMLSpanElement | null) => {
    const slot = face?.parentElement
    if (!face || !slot || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry || !face.getClientRects().length) return
      const box = entry.borderBoxSize[0]
      if (axis !== "height")
        slot.style.width = (box?.inlineSize ?? entry.contentRect.width) + "px"
      if (axis !== "width")
        slot.style.height = (box?.blockSize ?? entry.contentRect.height) + "px"
    })
    observer.observe(face)
    return () => {
      observer.disconnect()
      slot.style.removeProperty("width")
      slot.style.removeProperty("height")
    }
  }
}

const observers = {
  width: observeSize("width"),
  height: observeSize("height"),
  both: observeSize("both"),
}

type AnimatedSizeProps = {
  children: React.ReactNode
  "data-action-label"?: string
  gap?: number
  axis?: SizeAxis
  className?: string
  contentClassName?: string
  contentMaxWidth?: number
}

function AnimatedSize({
  children,
  axis = "both",
  className,
  contentClassName,
  contentMaxWidth,
  gap,
  "data-action-label": label,
  ...props
}: AnimatedSizeProps) {
  return (
    <span
      {...props}
      style={{ gap }}
      data-animated-size={axis}
      className={cn(
        "inline-flex min-w-0 items-start overflow-clip",
        axis === "height" && "w-full",
        className
      )}
    >
      <span
        data-action-label={label}
        ref={observers[axis]}
        style={{ maxWidth: contentMaxWidth }}
        className={cn(
          "block shrink-0",
          axis === "height" ? "w-full" : "w-max",
          contentClassName
        )}
      >
        {children}
      </span>
    </span>
  )
}

function AnimatedContent({
  axis = "width",
  contentClassName,
  className,
  gap,
  ...props
}: AnimatedSizeProps) {
  return (
    <AnimatedSize
      {...props}
      axis={axis}
      data-action-fit=""
      className={cn("items-center justify-center gap-[inherit]", className)}
      contentClassName={cn(
        "inline-flex items-center justify-center gap-[inherit]",
        contentClassName
      )}
      gap={gap}
    />
  )
}

export { AnimatedContent, AnimatedSize }
