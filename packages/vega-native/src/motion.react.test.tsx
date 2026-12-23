// @vitest-environment jsdom
import React, { act, type ReactNode } from "react"
import { morphPaths } from "@jackkkonggg/vega-tokens"
import { createRoot } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { AnimatedContent } from "./animated-size"
import { HeroControls } from "./hero-controls"
import { MorphIcon } from "./morph-icon"
import { motion, usePressScale } from "./motion"
import { recordKey, recordPointer } from "./motion-input"
import { DisclosurePanel } from "./motion-parts"
import { PosterFrame, posterClearance } from "./poster-frame"
import { RailPager } from "./rail"

type Touch = {
  nativeEvent: { pageX: number; pageY: number; locationX: number }
}
// The sources rely on the host's automatic JSX runtime.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, React })
const native = vi.hoisted(() => ({
  reduce: (_value: boolean) => {},
  direction: "ltr",
  capture: (_event: Touch) => false,
  scrub: (_event: Touch) => {},
  touch: new Map<string, (event: Touch) => void>(),
  state: "active",
  notifyVisibility: () => {},
  measure: (_width: number, _height: number) => {},
  runs: [] as {
    duration: number
    toValue: number
    finish: () => void
    stopped: boolean
    easing: (t: number) => number
  }[],
}))

vi.mock("react-native", () => ({
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => false,
    addEventListener: (_name: string, listener: typeof native.reduce) => {
      native.reduce = listener
      return {
        remove: () => {
          native.reduce = () => {}
        },
      }
    },
  },
  AppState: {
    get currentState() {
      return native.state
    },
    addEventListener: (_name: string, listener: () => void) => {
      native.notifyVisibility = listener
      return {
        remove: () => {
          native.notifyVisibility = () => {}
        },
      }
    },
  },
  I18nManager: { isRTL: false },
  Platform: { OS: "macos" },
  Easing: { bezier: () => (t: number) => t, linear: (t: number) => t },
  StyleSheet: { absoluteFill: {} },
  Animated: {
    multiply: () => 0,
    createAnimatedComponent: (node: unknown) => node,
    View: ({
      children,
      onTouchStart,
      onTouchCancel,
      style,
    }: {
      style?: { overflow?: string }
      children: ReactNode
      onTouchStart?: () => void
      onTouchCancel?: () => void
    }) => (
      <div
        data-overflow={style?.overflow}
        onTouchStart={onTouchStart}
        onTouchCancel={onTouchCancel}
      >
        {children}
      </div>
    ),
    Value: class {
      setValue() {}
      interpolate() {
        return 0
      }
    },
    timing(
      _value: unknown,
      {
        duration,
        toValue,
        easing,
      }: { duration: number; toValue: number; easing: (t: number) => number }
    ) {
      const run = {
        duration,
        toValue,
        easing,
        finish: () => {},
        stopped: false,
      }
      return {
        start(callback: (result: { finished: boolean }) => void) {
          run.finish = () => callback({ finished: true })
          native.runs.push(run)
        },
        stop() {
          run.stopped = true
        },
      }
    },
  },
  Pressable: ({ children }: { children: ReactNode }) => (
    <button>{children}</button>
  ),
  View: ({
    children,
    onLayout,
    onMoveShouldSetResponderCapture,
    onResponderMove,
  }: {
    onMoveShouldSetResponderCapture?: typeof native.capture
    onResponderMove?: typeof native.scrub
    children: ReactNode
    onLayout?: (e: {
      nativeEvent: { layout: { width: number; height: number } }
    }) => void
  }) => {
    if (onMoveShouldSetResponderCapture)
      native.capture = onMoveShouldSetResponderCapture
    if (onResponderMove) native.scrub = onResponderMove
    if (onLayout)
      native.measure = (width, height) =>
        onLayout({ nativeEvent: { layout: { width, height } } })
    return <div>{children}</div>
  },
}))
vi.mock("react-native-svg", () => ({
  default: ({ children }: { children: ReactNode }) => <svg>{children}</svg>,
  Path: "path",
}))
vi.mock("./foundations", () => ({
  palette: { foreground: "#ffffff" },
}))
vi.mock("./action", () => ({
  Action: ({
    children,
    onPress,
    accessibilityLabel,
    onTouchStart,
  }: {
    onTouchStart?: (event: Touch) => void
    children: ReactNode
    onPress?: () => void
    accessibilityLabel?: string
  }) => {
    if (onTouchStart && accessibilityLabel)
      native.touch.set(accessibilityLabel, onTouchStart)
    return (
      <button onClick={onPress} aria-label={accessibilityLabel}>
        {children}
      </button>
    )
  },
}))
vi.mock("./direction", () => ({ readingDirection: () => native.direction }))
vi.mock("./focus", () => ({
  hoverEvents: () => ({}),
  macCursor: () => undefined,
  macFocusOutline: () => undefined,
}))

let container: HTMLElement
let root: ReturnType<typeof createRoot>
beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["performance", "requestAnimationFrame", "cancelAnimationFrame"],
  })
  container = document.createElement("div")
  root = createRoot(container)
  recordPointer()
  native.direction = "ltr"
  native.state = "active"
  native.touch.clear()
  native.runs = []
})
afterEach(() => {
  act(() => root.unmount())
  vi.useRealTimers()
})
async function render(child: ReactNode) {
  await act(async () => root.render(child))
}

it("reverses the same path mid-morph and settles immediately on a motion preference change", async () => {
  const icon = (active: boolean) => (
    <MorphIcon name="plus-check" active={active} />
  )
  await render(icon(false))
  const path = container.querySelector("path")!
  expect(path.getAttribute("d")).toBe(morphPaths["plus-check"](0))
  await render(icon(true))
  act(() => vi.advanceTimersByTime(48))
  const middle = path.getAttribute("d")
  expect(middle).not.toBe(morphPaths["plus-check"](0))
  expect(middle).not.toBe(morphPaths["plus-check"](1))
  await render(icon(false))
  expect(path.getAttribute("d")).toBe(middle)
  act(() => vi.advanceTimersByTime(32))
  expect(path.getAttribute("d")).not.toBe(middle)
  act(() => native.reduce(true))
  expect(path.getAttribute("d")).toBe(morphPaths["plus-check"](0))
  await render(icon(true))
  expect(path.getAttribute("d")).toBe(morphPaths["plus-check"](1))
  act(() => native.reduce(false))
  recordKey()
  await render(icon(false))
  expect(container.querySelector("path")).toBe(path)
  expect(path.getAttribute("d")).toBe(morphPaths["plus-check"](0))
  expect(vi.getTimerCount()).toBe(0)
})

it("presses, and cancels a pending release under Reduce Motion", async () => {
  function Press({ down }: { down: boolean }) {
    usePressScale(down, false)
    return null
  }
  await render(<Press down={false} />)
  await render(<Press down />)
  expect(native.runs[0].toValue).toBe(0.98)
  expect(native.runs[0].duration).toBe(150)
  await render(<Press down={false} />)
  expect(native.runs[0].stopped).toBe(true)
  expect(native.runs[1].duration).toBe(300)
  act(() => native.reduce(true))
  expect(native.runs[1].stopped).toBe(true)
  await render(<Press down />)
  expect(native.runs).toHaveLength(2)
})

const slides = [
  { key: "a", title: "One" },
  { key: "b", title: "Two" },
  { key: "c", title: "Three" },
]
function hero(running: boolean, onElapsed: () => void, active = 0) {
  return (
    <HeroControls
      slides={slides}
      active={active}
      running={running}
      playing
      onSelect={() => {}}
      onElapsed={onElapsed}
      onTogglePlaying={() => {}}
    />
  )
}

it("pauses the one progress clock, resumes from elapsed time and drops stale completions", async () => {
  const advance = vi.fn()
  await render(hero(true, advance))
  const first = native.runs[0]
  expect(first.duration).toBe(8000)
  act(() => vi.advanceTimersByTime(2700))
  await render(hero(false, advance))
  expect(first.stopped).toBe(true)
  act(() => vi.advanceTimersByTime(9000))
  await render(hero(true, advance))
  const resumed = native.runs.at(-1)!
  expect(resumed.duration).toBe(5300)
  await render(hero(true, advance, 1))
  first.finish()
  resumed.finish()
  expect(advance).not.toHaveBeenCalled()
  const current = native.runs.find(
    (run) => run.duration === 8000 && !run.stopped
  )!
  current.finish()
  expect(advance).toHaveBeenCalledOnce()
})

it("resumes once if paused on the last frame before the driver completes", async () => {
  const advance = vi.fn()
  await render(hero(true, advance))
  act(() => vi.advanceTimersByTime(8001))
  await render(hero(false, advance))
  expect(advance).not.toHaveBeenCalled()
  await render(hero(true, advance))
  expect(advance).toHaveBeenCalledOnce()
  await render(hero(false, advance))
  await render(hero(true, advance))
  expect(advance).toHaveBeenCalledOnce()
})

it("stops the progress clock while the app is inactive and resumes only the remaining time", async () => {
  const advance = vi.fn()
  await render(hero(true, advance))
  const first = native.runs[0]
  act(() => vi.advanceTimersByTime(1900))
  native.state = "background"
  act(native.notifyVisibility)
  expect(first.stopped).toBe(true)
  act(() => vi.advanceTimersByTime(20000))
  first.finish()
  expect(advance).not.toHaveBeenCalled()
  native.state = "active"
  act(native.notifyVisibility)
  const remaining = native.runs.at(-1)!
  expect(remaining.duration).toBe(6100)
  remaining.finish()
  expect(advance).toHaveBeenCalledOnce()
})

it("keeps disclosure content through an interrupted collapse and removes it on completion", async () => {
  const disclosure = (open: boolean) => (
    <DisclosurePanel open={open}>Details</DisclosurePanel>
  )
  await render(disclosure(true))
  const frame = container.firstElementChild!
  expect(frame.getAttribute("data-overflow")).toBe("visible")
  await render(disclosure(false))
  expect(frame.getAttribute("data-overflow")).toBe("hidden")
  const interrupted = native.runs.at(-1)!
  expect(container.textContent).toBe("Details")
  await render(disclosure(true))
  expect(interrupted.stopped).toBe(true)
  expect(native.runs.at(-1)?.duration).toBe(300)
  expect(frame.getAttribute("data-overflow")).toBe("hidden")
  act(() => native.runs.at(-1)!.finish())
  expect(frame.getAttribute("data-overflow")).toBe("visible")
  await render(disclosure(false))
  expect(native.runs.at(-1)?.duration).toBe(150)
  act(() => native.runs.at(-1)!.finish())
  expect(container.textContent).toBe("")
  await render(disclosure(true))
  recordKey()
  await render(disclosure(false))
  expect(container.textContent).toBe("")
})

it("manual page selection uses one-based labels and skips animation for keyboard or reduced motion", async () => {
  const change = vi.fn()
  const pager = (count: number) => (
    <RailPager
      count={count}
      page={1}
      label={(page) => "Go to " + page}
      onPageChange={change}
    />
  )
  await render(pager(1))
  expect(container.querySelector("button")).toBeNull()
  await render(pager(3))
  const buttons = container.querySelectorAll("button")
  expect(
    Array.from(buttons, (button) => button.getAttribute("aria-label"))
  ).toEqual(["Go to 1", "Go to 2", "Go to 3"])
  act(() => buttons[2].click())
  expect(change).toHaveBeenLastCalledWith(3, true)
  recordKey()
  act(() => buttons[1].click())
  expect(change).toHaveBeenLastCalledWith(2, false)
  recordPointer()
  act(() => native.reduce(true))
  act(() => buttons[2].click())
  expect(change).toHaveBeenLastCalledWith(3, false)
})

it.each(["ltr", "rtl"])(
  "scrubs across adjacent rail marks and leaves vertical gestures alone in %s",
  async (direction) => {
    native.direction = direction
    const change = vi.fn()
    await render(
      <RailPager count={4} page={2} label={String} onPageChange={change} />
    )
    const touch = (x: number, y = 0) => ({
      nativeEvent: {
        pageX: direction === "rtl" ? 100 - x : 100 + x,
        pageY: y,
        locationX: 8,
      },
    })
    const down = native.touch.get("2")!
    down(touch(0))
    expect(native.capture(touch(4, 8))).toBe(false)
    expect(native.capture(touch(24, 8))).toBe(false)
    down(touch(0))
    expect(native.capture(touch(6, 2))).toBe(true)
    native.scrub(touch(9))
    native.scrub(touch(12))
    native.scrub(touch(60))
    native.scrub(touch(-30))
    expect(change.mock.calls).toEqual([
      [3, true],
      [4, true],
      [1, true],
    ])
  }
)

it("fits just the action width, including zero, and skips keyboard changes", async () => {
  await render(
    <AnimatedContent>
      <span />
    </AnimatedContent>
  )
  act(() => native.measure(72, 38))
  act(() => native.measure(72, 44))
  expect(native.runs).toHaveLength(0)
  act(() => native.measure(0, 44))
  expect(native.runs.map((run) => run.toValue)).toEqual([0])
  recordKey()
  act(() => native.measure(90, 44))
  expect(native.runs).toHaveLength(1)
  expect(native.runs[0].stopped).toBe(true)
})

it("reserves both poster edges and the portrait lift without changing the page pitch", () => {
  for (const variant of ["portrait", "landscape"] as const) {
    const { style, contentContainerStyle } = posterClearance(211, 317, variant)
    expect(contentContainerStyle.paddingHorizontal).toBe(3)
    expect(contentContainerStyle.paddingVertical).toBe(
      variant === "portrait" ? 6 : 4
    )
    expect(
      style.marginHorizontal + contentContainerStyle.paddingHorizontal
    ).toBe(0)
    expect(style.marginVertical + contentContainerStyle.paddingVertical).toBe(0)
  }
})

it("interrupts a poster compression on touch cancellation", async () => {
  await render(
    <PosterFrame>
      <span />
    </PosterFrame>
  )
  const frame = container.firstElementChild!
  act(() => {
    frame.dispatchEvent(new Event("touchstart", { bubbles: true }))
  })
  expect(native.runs[0]).toMatchObject({
    duration: 150,
    toValue: 0.98,
    easing: motion.spring,
  })
  act(() => {
    frame.dispatchEvent(new Event("touchcancel", { bubbles: true }))
  })
  expect(native.runs[0].stopped).toBe(true)
  expect(native.runs[1]).toMatchObject({
    duration: 300,
    toValue: 1,
    easing: motion.spring,
  })
})
