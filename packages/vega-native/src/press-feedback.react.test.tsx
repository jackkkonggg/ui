// @vitest-environment jsdom
import React, { act, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ButtonGroup, SplitButton } from "./choices"
import { Combobox, ComboboxTrigger } from "./combobox"
import { Button, type ButtonProps } from "./controls"
import { recordPointer } from "./motion-input"
import { Sidebar } from "./navigation"
import {
  RadioCard,
  RadioGroup,
  RadioGroupItem,
  ToggleCard,
} from "./radio-group"
import { Select, SelectTrigger } from "./select"

// The sources rely on the host's automatic JSX runtime.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, React })

type Props = Record<string, any>
const native = vi.hoisted(() => ({
  /** The latest props of each host view, by test ID or accessible name. */
  views: new Map<string, Record<string, any>>(),
  reduce: (_value: boolean) => {},
}))

vi.mock("react-native", async () => {
  const React = await import("react")
  const Parent = React.createContext<Props | null>(null)
  const host = (props: Props) => {
    const view = { ...props, parent: React.useContext(Parent) }
    const name = props.testID ?? props.accessibilityLabel
    if (name) native.views.set(name, view)
    return (
      <Parent.Provider value={view}>
        <div>
          {typeof props.children === "function" ? null : props.children}
        </div>
      </Parent.Provider>
    )
  }
  class Value {
    constructor(public current: number) {}
    setValue(next: number) {
      this.current = next
    }
    interpolate() {
      return 0
    }
  }
  return {
    AccessibilityInfo: {
      isReduceMotionEnabled: async () => false,
      addEventListener: (_name: string, listener: typeof native.reduce) => {
        native.reduce = listener
        return { remove() {} }
      },
      sendAccessibilityEvent() {},
    },
    Animated: {
      Value,
      View: host,
      createAnimatedComponent: (node: unknown) => node,
      timing: (value: Value, { toValue }: { toValue: number }) => ({
        start: () => value.setValue(toValue),
        stop() {},
      }),
    },
    Easing: { bezier: () => (t: number) => t, linear: (t: number) => t },
    I18nManager: { isRTL: false },
    Platform: { OS: "macos" },
    Pressable: host,
    ScrollView: host,
    StyleSheet: { create: (styles: unknown) => styles, hairlineWidth: 1 },
    TextInput: host,
    View: host,
    useWindowDimensions: () => ({ width: 1000, height: 800 }),
  }
})
vi.mock("./foundations", async () => {
  const { createContext } = await import("react")
  const { colors } = await import("@jackkkonggg/vega-tokens")
  const pass = ({ children }: { children?: ReactNode }) => <>{children}</>
  return {
    Foreground: pass,
    Icon: () => null,
    Text: pass,
    TextDirection: createContext(undefined),
    inputTextStyle: () => ({}),
    textOf: (node: unknown) => (typeof node === "string" ? node : undefined),
    textRuns: (node: ReactNode) => node,
    usePalette: () => colors.dark,
  }
})
vi.mock("./morph-icon", () => ({ MorphIcon: () => null }))
vi.mock("./overlay", () => ({ Overlay: () => null }))
vi.mock("./overlay-background", () => ({ OverlayBackground: () => null }))

const flat = (style: unknown): Props =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flat))
    : ((style || {}) as Props)
const scaleOf = (view: Props) =>
  flat(view.style).transform?.[0].scale.current ?? 1
const view = (name: string) => native.views.get(name)!
const scale = (name: string) => scaleOf(view(name))

let root: ReturnType<typeof createRoot>
beforeEach(() => {
  native.views.clear()
  recordPointer()
  root = createRoot(document.createElement("div"))
})
afterEach(() => act(() => root.unmount()))
const render = (node: ReactNode) => act(async () => root.render(node))
const hover = (name: string) => act(() => view(name).onHoverIn({}))
const press = (name: string) =>
  act(() => view(name).onPressIn({ nativeEvent: {} }))
const release = (name: string) => act(() => view(name).onPressOut({}))

describe("a control that stands alone", () => {
  const trigger = (state?: ButtonProps["accessibilityState"]) => (
    <Button testID="trigger" accessibilityState={state}>
      Options
    </Button>
  )

  it("moves as a closed popup's trigger", async () => {
    await render(trigger({ expanded: false }))
    hover("trigger")
    expect(scale("trigger")).toBe(1.02)
    press("trigger")
    expect(scale("trigger")).toBe(0.98)
    release("trigger")
    expect(scale("trigger")).toBe(1.02)
  })

  it.each([{ expanded: true }, { busy: true }])(
    "stays still while %o",
    async (state) => {
      await render(trigger(state))
      hover("trigger")
      press("trigger")
      expect(scale("trigger")).toBe(1)
    }
  )

  it("settles when its popup opens under the pointer", async () => {
    await render(trigger({ expanded: false }))
    hover("trigger")
    await render(trigger({ expanded: true }))
    expect(scale("trigger")).toBe(1)
    await render(trigger({ expanded: false }))
    expect(scale("trigger")).toBe(1.02)
  })

  it("moves as a radio card, as a toggle card does, while a small radio stays still", async () => {
    await render(
      <RadioGroup>
        <RadioCard testID="card" value="a">
          A
        </RadioCard>
        <RadioGroupItem testID="radio" value="b" />
        <ToggleCard testID="toggle" pressed={false} onPressedChange={() => {}}>
          C
        </ToggleCard>
      </RadioGroup>
    )
    for (const name of ["card", "toggle"]) {
      hover(name)
      expect(scale(name)).toBe(1.02)
      press(name)
      expect(scale(name)).toBe(0.98)
    }
    hover("radio")
    press("radio")
    expect(scale("radio")).toBe(1)
  })

  it.each([
    [
      "select",
      (open: boolean) => (
        <Select testID="field" open={open}>
          <SelectTrigger />
        </Select>
      ),
    ],
    [
      "combobox",
      (open: boolean) => (
        <Combobox testID="field" open={open}>
          <ComboboxTrigger />
        </Combobox>
      ),
    ],
  ])("moves as a %s trigger until its list opens", async (_name, field) => {
    await render(field(false))
    hover("field")
    expect(scale("field")).toBe(1.02)
    press("field")
    expect(scale("field")).toBe(0.98)
    release("field")
    await render(field(true))
    expect(scale("field")).toBe(1)
  })

  it("keeps the sidebar's toggle still, open or closed", async () => {
    await render(
      <Sidebar label="Sections" items={[]} value="" onValueChange={() => {}} />
    )
    hover("Hide sidebar")
    expect(scale("Hide sidebar")).toBe(1)
    await act(async () => view("Hide sidebar").onPress({ nativeEvent: {} }))
    hover("Show sidebar")
    press("Show sidebar")
    expect(scale("Show sidebar")).toBe(1)
  })
})

describe("a split button", () => {
  type Half = Partial<ButtonProps>
  const split = (primary: Half = {}, trigger: Half | null = {}) => (
    <SplitButton
      trigger={
        trigger && (
          <Button testID="more" {...trigger}>
            More
          </Button>
        )
      }
    >
      <Button testID="play" {...primary}>
        Play
      </Button>
    </SplitButton>
  )
  const group = () => view("play").parent
  const leave = (name: string) => act(() => view(name).onHoverOut({}))
  const halves = () => [scale("play"), scale("more")]

  it("grows whole under the pointer, and neither a press nor a half changes that", async () => {
    await render(split())
    for (const half of ["play", "more"]) {
      hover(half)
      press(half)
      expect(scaleOf(group())).toBe(1.02)
      expect(halves()).toEqual([1, 1])
      release(half)
      leave(half)
      expect(scaleOf(group())).toBe(1)
    }
  })

  it("holds still while its menu is open and grows again under the pointer when it closes", async () => {
    await render(split({}, { accessibilityState: { expanded: false } }))
    hover("more")
    expect(scaleOf(group())).toBe(1.02)
    await render(split({}, { accessibilityState: { expanded: true } }))
    expect(scaleOf(group())).toBe(1)
    await render(split({}, { accessibilityState: { expanded: false } }))
    expect(scaleOf(group())).toBe(1.02)
  })

  it.each([
    ["the action is pending", { pending: true }, {}, [1, 1]],
    ["the action is busy", { accessibilityState: { busy: true } }, {}, [1, 1]],
    [
      "both halves are disabled",
      { disabled: true },
      { disabled: true },
      [1, 1],
    ],
    ["only the action is disabled", { disabled: true }, {}, [1, 1.02]],
    ["only the menu is disabled", {}, { disabled: true }, [1.02, 1]],
  ] as const)(
    "grows only over a half that answers when %s",
    async (_name, primary, trigger, expected) => {
      await render(split(primary, trigger))
      for (const [index, half] of ["play", "more"].entries()) {
        hover(half)
        expect(scaleOf(group())).toBe(expected[index])
        leave(half)
      }
    }
  )

  it("does not grow under Reduce Motion or from keyboard focus", async () => {
    await render(split())
    act(() => view("play").onFocus({}))
    expect(scaleOf(group())).toBe(1)
    hover("play")
    act(() => native.reduce(true))
    expect(scaleOf(group())).toBe(1)
  })

  it("stays with the rest of a larger group", async () => {
    await render(
      <ButtonGroup>
        {split()}
        <Button testID="last">Last</Button>
      </ButtonGroup>
    )
    hover("play")
    hover("last")
    expect(scaleOf(group())).toBe(1)
    expect(scale("last")).toBe(1)
  })

  it("leaves the movement to its action when there is no trigger", async () => {
    await render(split({}, null))
    hover("play")
    expect(scaleOf(group())).toBe(1)
    expect(scale("play")).toBe(1.02)
  })
})
