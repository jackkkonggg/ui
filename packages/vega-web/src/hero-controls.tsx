"use client"

import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react"

import { isPagingKey } from "./carousel-keyboard.js"
import { carouselKey, heroState } from "./carousel-model.js"
import type { HeroControlsProps as HeroProps } from "./carousel.types.js"
import { cn } from "./layout-classes.js"
import { MorphIcon } from "./morph-icon.js"

/** Place the slide actions first and HeroControls last. */
export function HeroActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("vega-hero-actions", className)} {...props} />
}

export type HeroControlsProps = HeroProps & { className?: string }

export function HeroControls(props: HeroControlsProps) {
  const {
    slides,
    active,
    playing,
    onSelect,
    onTogglePlaying,
    onElapsed,
    className,
  } = props
  const steps = useRef<HTMLDivElement>(null)
  const [scrubbing, setScrubbing] = useState(false)
  const contact = useRef<{ id: number; x: number } | null>(null)
  const { visible, selected, page, label, toggleLabel, intervalMs, advancing } =
    heroState(props, scrubbing)
  const activeKey = slides[active]?.key
  useLayoutEffect(() => {
    const viewport = steps.current
    const step = viewport?.children[selected]
    if (!viewport) return

    // Scroll only the dots, including while the selected track expands.
    const resize = new ResizeObserver(() => {
      const overflow = viewport.scrollWidth > viewport.clientWidth
      viewport.toggleAttribute("data-overflow", overflow)
      if (!overflow || !step) return
      const frame = viewport.getBoundingClientRect()
      const item = step.getBoundingClientRect()
      if (item.left < frame.left) viewport.scrollLeft += item.left - frame.left
      else if (item.right > frame.right)
        viewport.scrollLeft += item.right - frame.right
    })
    resize.observe(viewport)
    if (step) resize.observe(step)
    return () => resize.disconnect()
  }, [activeKey, selected, visible.length])

  if (visible.length < 2) return null

  function navigate(event: KeyboardEvent<HTMLButtonElement>, position: number) {
    if (!isPagingKey(event)) return
    const next = carouselKey(position + 1, event.key, {
      count: visible.length,
      direction:
        getComputedStyle(event.currentTarget).direction === "rtl"
          ? "rtl"
          : "ltr",
      loop: true,
    })
    if (next === undefined) return
    event.preventDefault()
    event.stopPropagation()
    steps.current
      ?.querySelectorAll("button")
      [next - 1]?.focus({ preventScroll: true })
    onSelect(visible[next - 1])
  }

  // Treat a compact strip as a single scrubbing surface. Preserve ordinary
  // button clicks and let overflowing strips scroll natively.
  function begin(event: PointerEvent<HTMLDivElement>) {
    const strip = event.currentTarget
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      strip.scrollWidth > strip.clientWidth
    )
      return
    contact.current = { id: event.pointerId, x: event.clientX }
    setScrubbing(true)
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    const start = contact.current
    if (start?.id !== event.pointerId || Math.abs(start.x - event.clientX) < 4)
      return
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function cancel() {
    contact.current = null
    setScrubbing(false)
  }

  function commit(event: PointerEvent<HTMLDivElement>) {
    if (contact.current?.id !== event.pointerId) return
    cancel()
    const strip = event.currentTarget
    if (!strip.hasPointerCapture(event.pointerId)) return
    const hit = strip.ownerDocument.elementFromPoint(
      event.clientX,
      event.clientY
    )
    const step = hit?.closest("button")
    if (!step || !strip.contains(step)) return
    const next = Array.from(strip.children).indexOf(step)
    if (next >= 0) onSelect(visible[next])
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
      <div
        ref={steps}
        className="vega-hero-steps"
        style={style}
        onPointerDown={begin}
        onPointerMove={scrub}
        onPointerUp={commit}
        onPointerCancel={cancel}
        onPointerLeave={cancel}
        onLostPointerCapture={(event) => {
          if (event.target === event.currentTarget) cancel()
        }}
      >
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
              tabIndex={position + 1 === page ? 0 : -1}
              onKeyDown={(event) => navigate(event, position)}
              onClick={() => onSelect(index)}
            >
              <span className="vega-hero-mark" aria-hidden="true">
                {current && (
                  <ProgressFill
                    running={advancing}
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
        aria-label={toggleLabel}
        data-playing={playing}
        onClick={onTogglePlaying}
      >
        <MorphIcon name="play-pause" active={playing} size={18} />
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
  const clock = useRef<{ animation: Animation; delivered: boolean } | null>(
    null
  )
  const finish = useEffectEvent((animation: Animation) => {
    const current = clock.current
    if (
      current?.animation !== animation ||
      current.delivered ||
      !running ||
      fill.current?.ownerDocument.hidden
    )
      return
    current.delivered = true
    onElapsed()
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
    clock.current = { animation, delivered: false }
    animation.onfinish = () => finish(animation)
    return () => {
      animation.onfinish = null
      animation.cancel()
      clock.current = null
    }
  }, [intervalMs])

  useLayoutEffect(() => {
    const doc = fill.current!.ownerDocument
    function sync() {
      if (!clock.current || clock.current.delivered) return
      const { animation } = clock.current
      if (!running || doc.hidden) animation.pause()
      // play() rewinds a finished animation, even if its finish event is queued.
      else if (Number(animation.currentTime) >= intervalMs) finish(animation)
      else animation.play()
    }
    sync()
    doc.addEventListener("visibilitychange", sync)
    return () => doc.removeEventListener("visibilitychange", sync)
  }, [running, intervalMs])

  return <span ref={fill} className="vega-hero-fill" />
}
