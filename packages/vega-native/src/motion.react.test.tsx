// @vitest-environment jsdom
import React, { act, type ReactNode } from "react"
import { morphPaths } from "@jackkkonggg/vega-tokens"
import { createRoot } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { AnimatedContent, AnimatedSize } from "./animated-size"
import { SplitButton, Switch } from "./choices"
import { JoinedButtonGroup } from "./controls"
import { HeroControls } from "./hero-controls"
import { JoinedEdge, useJoinedEdges, useJoinedStroke } from "./joined-edge"
import { MorphIcon } from "./morph-icon"
import { motion, usePressScale } from "./motion"
import { recordKey, recordPointer } from "./motion-input"
import { DisclosurePanel } from "./motion-parts"
import { usePresentation } from "./overlay-motion"
import { PosterFrame, posterClearance } from "./poster-frame"
import { ProgressFill } from "./progress-fill"
import { RailPager } from "./rail"
import { Pending } from "./reveal"

type Touch = {
  nativeEvent: { pageX: number; pageY: number; locationX: number }
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true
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
    parallel(
      animations: {
        start: (callback: (result: { finished: boolean }) => void) => void
        stop: () => void
      }[]
    ) {
      return {
        start(done: (result: { finished: boolean }) => void) {
          let remaining = animations.length
          for (const animation of animations)
            animation.start((result) => {
              if (--remaining === 0) done(result)
            })
        },
        stop: () => animations.forEach((animation) => animation.stop()),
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
  usePalette: () => ({ foreground: "#ffffff" }),
  useForeground: () => undefined,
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
vi.mock("./direction", () => ({ useDirection: () => native.direction }))
vi.mock("./controls", () => ({
  JoinedButtonGroup: React.createContext(undefined),
  joinedStyle: () => ({ alignSelf: "stretch" }),
}))
vi.mock("./field", () => ({ useChoiceField: () => ({}) }))
vi.mock("./focus", () => ({
  hoverEvents: () => ({}),
  macCursor: () => undefined,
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

it("keeps anchors still, presses standalone actions and cancels a pending release under Reduce Motion", async () => {
  function Press({
    down,
    anchor = false,
  }: {
    down: boolean
    anchor?: boolean
  }) {
    usePressScale(
      down,
      anchor ? { accessibilityState: { expanded: false } } : {}
    )
    return null
  }
  await render(<Press down={false} />)
  await render(<Press down anchor />)
  expect(native.runs).toHaveLength(0)
  await render(<Press down />)
  expect(native.runs[0].toValue).toBe(0.98)
  expect(native.runs[0].duration).toBe(70)
  await render(<Press down={false} />)
  expect(native.runs[0].stopped).toBe(true)
  expect(native.runs[1].duration).toBe(300)
  act(() => native.reduce(true))
  expect(native.runs[1].stopped).toBe(true)
  await render(<Press down />)
  expect(native.runs).toHaveLength(2)
})

it("moves the thumb toward the local inline end even on an LTR device", async () => {
  native.direction = "rtl"
  await render(<Switch checked={false} />)
  await render(<Switch checked />)
  expect(native.runs).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ duration: 300, toValue: -14 }),
      expect.objectContaining({ duration: 150, toValue: 1 }),
    ])
  )
  native.direction = "ltr"
  await render(<Switch checked />)
  expect(native.runs.at(-1)).toMatchObject({ duration: 300, toValue: 14 })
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

function Panel({
  kind,
  visible,
  ready = true,
  exit,
}: {
  kind: Parameters<typeof usePresentation>[3]
  visible: boolean
  ready?: boolean
  exit: () => void
}) {
  const { scale } = usePresentation(visible, ready, exit, kind)
  return <div style={{ transform: `scale(${scale})` }} />
}

it.each([
  ["frequent", 0.96, [300, 300], [150, 150]],
  ["popup", 0.96, [300, 300], [150, 150]],
  ["dialog", 0.98, [150, 300], [150, 150]],
  ["sheet", 1, [150, 500], [150, 300]],
  ["sonner", 1, [150, 300], [150, 150]],
] as const)(
  "waits for measurement and the last %s exit animation",
  async (kind, scale, enter, leave) => {
    const exit = vi.fn()
    await render(<Panel kind={kind} visible ready={false} exit={exit} />)
    expect(native.runs).toHaveLength(0)
    await render(<Panel kind={kind} visible exit={exit} />)
    expect(container.firstElementChild?.getAttribute("style")).toContain(
      `scale(${scale})`
    )
    expect(native.runs.map((run) => run.duration)).toEqual(enter)
    await render(<Panel kind={kind} visible={false} exit={exit} />)
    const closing = native.runs.slice(enter.length)
    expect(closing.map((run) => run.duration)).toEqual(leave)
    for (const run of closing) {
      expect(exit).not.toHaveBeenCalled()
      run.finish()
    }
    expect(exit).toHaveBeenCalledOnce()
  }
)

it("cancels an interrupted exit and dismisses immediately for keyboard and Reduce Motion", async () => {
  const exit = vi.fn()
  const dialog = (visible: boolean) => (
    <Panel kind="dialog" visible={visible} exit={exit} />
  )
  await render(dialog(true))
  await render(dialog(false))
  const closing = native.runs.slice(-2)
  await render(dialog(true))
  expect(closing.every((run) => run.stopped)).toBe(true)
  expect(exit).not.toHaveBeenCalled()
  const count = native.runs.length
  recordKey()
  await render(dialog(false))
  expect(exit).toHaveBeenCalledOnce()
  expect(native.runs).toHaveLength(count)
  recordPointer()
  await render(dialog(true))
  await render(dialog(false))
  const pending = native.runs.slice(-2)
  act(() => native.reduce(true))
  expect(pending.every((run) => run.stopped)).toBe(true)
  expect(exit).toHaveBeenCalledTimes(2)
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

it("fades only a sustained fallback and cancels a stale exit on reload", async () => {
  const show = (value?: number | null) =>
    render(
      <Pending value={value} fallback={<span>placeholder</span>}>
        {(result) => <button>{result ?? "empty"}</button>}
      </Pending>
    )
  await show()
  expect(container.querySelector("button")).toBeNull()
  act(() => vi.advanceTimersByTime(149))
  await show(0)
  expect(container.textContent).toBe("0")
  expect(native.runs).toHaveLength(0)
  await show()
  act(() => vi.advanceTimersByTime(150))
  await show(null)
  expect(container.textContent).toBe("emptyplaceholder")
  expect(native.runs[0]).toMatchObject({ duration: 150, toValue: 0 })
  await show()
  expect(native.runs[0].stopped).toBe(true)
  act(() => native.runs[0].finish())
  expect(container.textContent).toBe("placeholder")
  act(() => vi.advanceTimersByTime(500))
  await show(2)
  act(() => native.runs[1].finish())
  expect(container.textContent).toBe("2")
  await show(3)
  expect(native.runs).toHaveLength(2)
  await show()
  act(() => vi.advanceTimersByTime(500))
  await show(4)
  act(() => native.reduce(true))
  expect(native.runs[2].stopped).toBe(true)
  expect(container.textContent).toBe("4")
})

it("sizes both axes on first layout without motion, then reverses both from the live size", async () => {
  await render(
    <AnimatedSize>
      <span />
    </AnimatedSize>
  )
  act(() => native.measure(120, 32))
  expect(native.runs).toHaveLength(0)
  act(() => native.measure(170, 44))
  expect(
    native.runs.map(({ duration, toValue }) => [duration, toValue])
  ).toEqual([
    [300, 170],
    [300, 44],
  ])
  act(() => native.measure(120, 32))
  expect(native.runs.slice(0, 2).every((run) => run.stopped)).toBe(true)
  expect(native.runs.slice(2).map((run) => run.toValue)).toEqual([120, 32])
  act(() => native.reduce(true))
  expect(native.runs.every((run) => run.stopped)).toBe(true)
})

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

it.each([false, true])(
  "assigns one stroke per joined edge and follows either neighbor, vertical=%s",
  async (vertical) => {
    function Item({ active }: { active: boolean }) {
      const stroke = useJoinedStroke(true, active, "hot")
      return (
        <span
          data-before={
            vertical ? stroke?.borderTopColor : stroke?.borderStartColor
          }
          data-after={
            vertical ? stroke?.borderBottomColor : stroke?.borderEndColor
          }
        />
      )
    }
    function Group({ active, count = 3 }: { active: number; count?: number }) {
      const edge = useJoinedEdges()
      return Array.from({ length: count }, (_, i) => (
        <JoinedEdge.Provider key={i} value={edge(i, vertical)}>
          <Item active={i === active} />
        </JoinedEdge.Provider>
      ))
    }
    await render(<Group active={-1} />)
    const [first, second, last] = container.querySelectorAll("span")
    expect(first.dataset.after).toBe("transparent")
    expect(second.dataset.after).toBe("transparent")
    expect(last.dataset.after).toBeUndefined()
    await render(<Group active={0} />)
    expect(second.dataset.before).toBe("hot")
    await render(<Group active={1} />)
    expect(second.dataset.before).toBeUndefined()
    expect(last.dataset.before).toBe("hot")
    await render(<Group active={-1} count={2} />)
    expect(second.dataset.after).toBeUndefined()
  }
)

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
    duration: 70,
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

it("clamps the shared progress fill and reverses it on reset", async () => {
  const fill = (progress: number) => (
    <ProgressFill progress={progress} color="white" />
  )
  await render(fill(0))
  await render(fill(0.33))
  await render(fill(1.2))
  await render(fill(NaN))
  expect(native.runs.map((run) => run.toValue)).toEqual([0.33, 1, 0])
  expect(native.runs.slice(0, 2).every((run) => run.stopped)).toBe(true)
})

it("restores independent feedback when the split trigger disappears", async () => {
  function Primary() {
    const joined = React.useContext(JoinedButtonGroup)
    return <span data-joined={Boolean(joined)} />
  }
  const split = (show: boolean) => (
    <SplitButton trigger={show && <button>Options</button>}>
      <Primary />
    </SplitButton>
  )
  await render(split(false))
  const primary = container.querySelector("span")!
  expect(primary.dataset.joined).toBe("false")
  await render(split(true))
  expect(primary.dataset.joined).toBe("true")
  await render(split(false))
  expect(primary.dataset.joined).toBe("false")
  expect(container.querySelector("span")).toBe(primary)
})
