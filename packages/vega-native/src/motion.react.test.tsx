// @vitest-environment jsdom
import React, { act, type ReactNode } from "react"
import { morphPaths } from "@jackkkonggg/vega-tokens"
import { createRoot } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { Switch } from "./choices"
import { HeroControls } from "./hero-controls"
import { MorphIcon } from "./morph-icon"
import { usePressScale } from "./motion"
import { recordKey, recordPointer } from "./motion-input"
import { DisclosurePanel } from "./motion-parts"
import { usePresentation } from "./overlay-motion"

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const native = vi.hoisted(() => ({
  reduce: (_value: boolean) => {},
  direction: "ltr",
  state: "active",
  notifyVisibility: () => {},
  runs: [] as {
    duration: number
    toValue: number
    finish: () => void
    stopped: boolean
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
  Animated: {
    multiply: () => 0,
    createAnimatedComponent: (node: unknown) => node,
    View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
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
      { duration, toValue }: { duration: number; toValue: number }
    ) {
      const run = { duration, toValue, finish: () => {}, stopped: false }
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
  Pressable: "button",
  View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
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
  Action: ({ children }: { children: ReactNode }) => (
    <button>{children}</button>
  ),
}))
vi.mock("./direction", () => ({ useDirection: () => native.direction }))
vi.mock("./controls", () => ({}))
vi.mock("./field", () => ({ useChoiceField: () => ({}) }))
vi.mock("./focus", () => ({ macCursor: () => undefined }))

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

it("presses only standalone actions and cancels a pending release under Reduce Motion", async () => {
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
  await render(disclosure(false))
  const interrupted = native.runs.at(-1)!
  expect(container.textContent).toBe("Details")
  await render(disclosure(true))
  expect(interrupted.stopped).toBe(true)
  expect(native.runs.at(-1)?.duration).toBe(300)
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
  ["frequent", 1, [], [150]],
  ["popup", 0.96, [150, 150], [150, 150]],
  ["dialog", 0.98, [150, 300], [150, 150]],
  ["sheet", 1, [150, 500], [150, 300]],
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
