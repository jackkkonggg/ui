"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

type Slot = { fallback: ReactNode; className?: string }

export function Reveal({
  ready,
  fallback,
  children,
  className,
}: Slot & { ready: boolean; children: ReactNode }) {
  const layer = useRef<HTMLDivElement>(null)
  const since = useRef(0)
  const [retained, setRetained] = useState(!ready)

  useLayoutEffect(() => {
    const node = layer.current
    if (!node) return
    const win = node.ownerDocument.defaultView!
    if (!ready) {
      since.current = win.performance.now()
      setRetained(true)
      return
    }
    const reduce = win.matchMedia("(prefers-reduced-motion: reduce)")
    const snap = win
      .getComputedStyle(node)
      .getPropertyValue("--vega-motion-snap")
      .trim()
    const duration = parseFloat(snap) * (snap.endsWith("ms") ? 1 : 1000)
    if (
      reduce.matches ||
      !(duration > 0) ||
      win.performance.now() - since.current < duration ||
      !node.animate
    ) {
      setRetained(false)
      return
    }
    const fade = node.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: "linear",
      fill: "forwards",
    })
    const finish = () => setRetained(false)
    fade.onfinish = finish
    reduce.addEventListener("change", finish)
    return () => {
      reduce.removeEventListener("change", finish)
      fade.onfinish = null
      fade.cancel()
    }
  }, [ready, retained])

  return (
    <div
      className={className}
      aria-busy={!ready}
      style={{ position: "relative", minWidth: 0 }}
    >
      {ready && children}
      {(!ready || retained) && (
        <div
          ref={layer}
          inert
          aria-hidden
          data-reveal-pane={ready ? undefined : "fallback"}
          data-reveal-leaving={ready ? "" : undefined}
          style={
            ready
              ? {
                  position: "absolute",
                  insetInline: 0,
                  top: 0,
                  pointerEvents: "none",
                }
              : undefined
          }
        >
          {fallback}
        </div>
      )}
    </div>
  )
}

export function Pending<T>({
  value,
  children,
  ...slot
}: Slot & { value: T | undefined; children: (value: T) => ReactNode }) {
  return (
    <Reveal {...slot} ready={value !== undefined}>
      {value !== undefined && children(value)}
    </Reveal>
  )
}
