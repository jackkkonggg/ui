// @vitest-environment jsdom
import React, { act, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { ChoiceCard, useRadioKeys } from "./choice-card"
import { recordPointer } from "./motion-input"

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
vi.mock("./keys", () => import("./keys.macos"))
vi.mock("./foundations", async () => {
  const { colors } = await import("@jackkkonggg/vega-tokens")
  const pass = ({ children }: { children?: ReactNode }) => <>{children}</>
  return {
    Foreground: pass,
    Text: pass,
    textRuns: (node: ReactNode) => node,
    palette: colors.dark,
  }
})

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
const card = (name: string, more: object = {}) => (
  <ChoiceCard
    testID={name}
    aria-label={name}
    selected={false}
    radio={false}
    fit={false}
    disabled={false}
    labelStyle={{}}
    onPress={() => {}}
    {...more}
  >
    {name}
  </ChoiceCard>
)

it.each([{ radio: true }, { radio: false }])(
  "a card grows under the pointer and draws in on a press, %o",
  async (kind) => {
    await render(card("card", kind))
    hover("card")
    expect(scale("card")).toBe(1.02)
    press("card")
    expect(scale("card")).toBe(0.98)
  }
)

it("a disabled card stays still", async () => {
  await render(card("card", { disabled: true }))
  hover("card")
  press("card")
  expect(scale("card")).toBe(1)
})

it("arrows move the selection past a disabled radio, wrap, and give the keyboard to the one selected", async () => {
  const items = [{ value: "a" }, { value: "b", disabled: true }, { value: "c" }]
  const focused: string[] = []
  const chosen: string[] = []
  let arrow = (_key: string) => {}
  function Set({ selected }: { selected: string }) {
    const { keys, radio } = useRadioKeys(items, selected, (value) =>
      chosen.push(value)
    )
    arrow = (key) =>
      keys.onKeyDown?.({
        nativeEvent: { key },
        preventDefault() {},
        stopPropagation() {},
      })
    for (const { value } of items)
      radio(value).ref({ focus: () => focused.push(value) } as never)
    return null
  }
  await render(<Set selected="a" />)
  act(() => arrow("ArrowDown"))
  expect(chosen).toEqual(["c"])
  await render(<Set selected="c" />)
  await vi.waitFor(() => expect(focused).toEqual(["c"]))
  act(() => arrow("ArrowRight"))
  expect(chosen).toEqual(["c", "a"])
})
