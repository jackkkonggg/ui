"use client"

import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
} from "react"
import { PauseIcon } from "@phosphor-icons/react/dist/ssr/Pause"
import { PlayIcon } from "@phosphor-icons/react/dist/ssr/Play"

import { cn } from "./layout-classes.js"

/** Place the slide actions first and HeroControls last. */
export function HeroActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("vega-hero-actions", className)} {...props} />
}

export type HeroControlsProps = {
  slides: readonly { key: string; title: string }[]
  /** Omit unavailable slides without renumbering the host's indices. */
  skipped?: ReadonlySet<string>
  active: number
  /** The user's autoplay preference, shared with the playback menu. */
  playing: boolean
  /** Temporarily stop the clock while the hero is hidden, occupied or loading. */
  running: boolean
  intervalMs?: number
  onSelect: (index: number) => void
  onTogglePlaying: () => void
  onElapsed: () => void
  label?: string
  playLabel?: string
  pauseLabel?: string
  className?: string
}

export function HeroControls({
  slides,
  skipped,
  active,
  playing,
  running,
  intervalMs = 8000,
  onSelect,
  onTogglePlaying,
  onElapsed,
  label = "Featured titles",
  playLabel = "Play carousel",
  pauseLabel = "Pause carousel",
  className,
}: HeroControlsProps) {
  const visible = slides.flatMap(({ key }, index) =>
    skipped?.has(key) ? [] : [index]
  )
  const steps = useRef<HTMLDivElement>(null)
  const selected = visible.indexOf(active)
  const activeKey = slides[active]?.key
  useLayoutEffect(() => {
    const viewport = steps.current
    const step = viewport?.children[selected]
    if (!viewport || !step) return

    // Scroll only the dots, including while the selected track expands.
    const resize = new ResizeObserver(() => {
      if (viewport.scrollWidth <= viewport.clientWidth) return
      const frame = viewport.getBoundingClientRect()
      const item = step.getBoundingClientRect()
      if (item.left < frame.left) viewport.scrollLeft += item.left - frame.left
      else if (item.right > frame.right)
        viewport.scrollLeft += item.right - frame.right
    })
    resize.observe(viewport)
    resize.observe(step)
    return () => resize.disconnect()
  }, [activeKey, selected, visible.length])

  if (visible.length < 2) return null

  function navigate(event: KeyboardEvent<HTMLButtonElement>, position: number) {
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return
    const { key, currentTarget } = event
    const count = visible.length
    let next: number
    if (key === "Home") next = 0
    else if (key === "End") next = count - 1
    else if (key === "ArrowLeft" || key === "ArrowRight") {
      const rtl = getComputedStyle(currentTarget).direction === "rtl"
      const delta = (key === "ArrowRight") !== rtl ? 1 : -1
      next = (position + delta + count) % count
    } else return

    event.preventDefault()
    event.stopPropagation()
    steps.current
      ?.querySelectorAll("button")
      [next]?.focus({ preventScroll: true })
    onSelect(visible[next])
  }

  const style: CSSProperties & { "--hero-count": number } = {
    "--hero-count": visible.length,
  }
  return (
    <div
      className={cn("vega-hero-controls", className)}
      role="group"
      aria-label={label}
    >
      <div ref={steps} className="vega-hero-steps" style={style}>
        {visible.map((index, position) => {
          const slide = slides[index]
          const current = index === active
          return (
            <button
              key={slide.key}
              className="vega-hero-step"
              type="button"
              aria-label={slide.title}
              aria-current={current || undefined}
              tabIndex={position === Math.max(selected, 0) ? 0 : -1}
              onKeyDown={(event) => navigate(event, position)}
              onClick={() => onSelect(index)}
            >
              <span className="vega-hero-mark" aria-hidden="true">
                {current && (
                  <ProgressFill
                    running={playing && running}
                    intervalMs={intervalMs}
                    onElapsed={onElapsed}
                  />
                )}
              </span>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="vega-hero-toggle"
        aria-label={playing ? pauseLabel : playLabel}
        data-playing={playing}
        onClick={onTogglePlaying}
      >
        <PauseIcon aria-hidden="true" size={18} weight="fill" />
        <PlayIcon aria-hidden="true" size={18} weight="fill" />
      </button>
    </div>
  )
}

// Only the current slide mounts a fill. Its animation is also the clock, so
// pausing or changing slides cannot leave a separate advance timer behind.
function ProgressFill({
  running,
  intervalMs,
  onElapsed,
}: Pick<HeroControlsProps, "running" | "onElapsed"> & { intervalMs: number }) {
  const fill = useRef<HTMLSpanElement>(null)
  const clock = useRef<Animation | null>(null)
  const finish = useEffectEvent(() => {
    if (running) onElapsed()
  })

  useLayoutEffect(() => {
    if (!fill.current || !Number.isFinite(intervalMs) || intervalMs <= 0) return
    const animation = fill.current.animate(
      [
        { transform: "translateX(calc(-100% + var(--hero-dot)))" },
        { transform: "translateX(0)" },
      ],
      { duration: intervalMs, fill: "both" }
    )
    clock.current = animation
    animation.onfinish = finish
    return () => {
      animation.onfinish = null
      animation.cancel()
      clock.current = null
    }
  }, [intervalMs])

  useLayoutEffect(() => {
    if (running) clock.current?.play()
    else clock.current?.pause()
  }, [running, intervalMs])

  return <span ref={fill} className="vega-hero-fill" />
}
