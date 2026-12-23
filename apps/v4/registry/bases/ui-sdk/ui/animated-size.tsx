"use client"

import type * as React from "react"
import { cn } from "cn"

type SizeAxis = "width" | "height" | "both"

/** Less than this is rounding, not a lack of room. */
const SLACK = 0.5

/**
 * The slot takes its face's size. Where the slot's own parent leaves it less width than that, the face is `data-cut` to
 * the room there is, so words in it can end in an ellipsis.
 */
function observeSize(axis: SizeAxis) {
  return (face: HTMLSpanElement | null) => {
    const slot = face?.parentElement
    if (!face || !slot || typeof ResizeObserver === "undefined") return
    const own = face.style.maxWidth
    let wanted = 0
    let room = Infinity
    let cut = false
    const uncut = () => {
      cut = false
      face.style.maxWidth = own
      delete face.dataset.cut
    }
    const fit = () => {
      // On its way to a new width the slot is narrower than its face for a moment.
      if (axis === "height" || slot.getAnimations?.().length) return
      if (room < wanted - SLACK) {
        cut = true
        face.style.maxWidth = room + "px"
        face.dataset.cut = ""
      } else if (cut) uncut()
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const box = entry.borderBoxSize?.[0]
        const width = box?.inlineSize ?? entry.contentRect.width
        if (entry.target === slot) {
          room = width
          continue
        }
        if (!face.getClientRects().length) continue
        // Cut, it says how wide it is allowed to be, unless what it holds became shorter than that.
        if (cut && width < room - SLACK) uncut()
        if (!cut) {
          wanted = width
          if (axis !== "height") slot.style.width = width + "px"
        }
        if (axis !== "width")
          slot.style.height =
            (box?.blockSize ?? entry.contentRect.height) + "px"
      }
      fit()
    })
    observer.observe(face)
    if (axis !== "height") observer.observe(slot)
    slot.addEventListener("transitionend", fit)
    return () => {
      observer.disconnect()
      slot.removeEventListener("transitionend", fit)
      slot.style.removeProperty("width")
      slot.style.removeProperty("height")
      uncut()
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
