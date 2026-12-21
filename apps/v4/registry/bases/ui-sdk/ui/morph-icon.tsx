"use client"

import { useLayoutEffect, useRef } from "react"
import { sourceOf } from "@ui-sdk/core"

import {
  morphPaint,
  morphPaths,
  morphProgress,
} from "@/registry/bases/ui-sdk/lib/morph-paths"

export type MorphIconName = keyof typeof morphPaths

export type MorphIconProps = {
  name: MorphIconName
  /** The second state of the pair. For chevrons, true means expanded. */
  active: boolean | 0.5
  className?: string
  size?: number | string
  "data-slot"?: string
}

/** Keep the icon mounted. Its parent control supplies the name and state. */
export function MorphIcon({
  name,
  active,
  size = "1em",
  className,
  "data-slot": slot = "morph-icon",
}: MorphIconProps) {
  const path = useRef<SVGPathElement>(null)
  const target = Number(active)
  const progress = useRef(target)
  const previous = useRef(name)
  const draw = morphPaths[name]
  useLayoutEffect(() => {
    const node = path.current!
    const changedPair = previous.current !== name
    previous.current = name
    const from = progress.current
    function paint(t: number) {
      progress.current = t
      node.setAttribute("d", draw(t))
    }
    const win = node.ownerDocument.defaultView!
    const keyboard = sourceOf() === "keyboard"
    if (from === target) return
    const reduce = win.matchMedia?.("(prefers-reduced-motion: reduce)")
    if (changedPair || !reduce || reduce.matches || keyboard) {
      paint(target)
      return
    }
    const snap = win
      .getComputedStyle(node)
      .getPropertyValue("--vega-motion-snap")
      .trim()
    const duration = parseFloat(snap) * (snap.endsWith("ms") ? 1 : 1000)
    if (!(duration > 0)) {
      paint(target)
      return
    }
    paint(from)
    const start = win.performance.now()
    let frame = win.requestAnimationFrame(tick)
    function tick(now: number) {
      const next = morphProgress(from, target, now - start, duration)
      paint(next)
      if (next !== target) frame = win.requestAnimationFrame(tick)
      else reduce?.removeEventListener("change", finish)
    }
    function finish() {
      win.cancelAnimationFrame(frame)
      paint(target)
    }
    reduce.addEventListener("change", finish, { once: true })
    return () => {
      win.cancelAnimationFrame(frame)
      reduce.removeEventListener("change", finish)
    }
  }, [name, draw, target])

  return (
    <svg
      data-slot={slot}
      data-morph={name}
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...morphPaint(name, "currentColor")}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path ref={path} d={draw(target)} />
    </svg>
  )
}
