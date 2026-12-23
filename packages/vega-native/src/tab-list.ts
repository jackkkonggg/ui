/**
 * What a row of tabs does on React Native, whatever it looks like: one Tab stop, the shared key model, focus after a
 * press, each tab's measured frame, and keeping the tab in use in sight of a scrolling strip.
 */
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
  selectionAfterFocus,
  type RovingItem as TabStop,
} from "@jackkkonggg/vega-ui/roving"
import { tabsBehaviour, type TabsOrientation } from "@jackkkonggg/vega-ui/tabs"
import type {
  LayoutChangeEvent,
  LayoutRectangle,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native"

import { readingDirection } from "./direction"
import { focusControl } from "./focus"
import { keyboardProps, pressFocuses, rovingTabStop } from "./keys"
import { useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

/** What each tab reports to its row, and the tab that holds the row's Tab stop. */
export type TabList = {
  stop: string | undefined
  register: (stop: TabStop, view: View | null) => void
  unregister: (value: string) => void
  measure: (value: string, frame: LayoutRectangle) => void
  pressed: (value: string, focus: boolean) => void
  blurred: (value: string) => void
}

export function useTabList({
  value,
  select,
  orientation,
  activation = "automatic",
  previousValue,
  strip,
  inset = 0,
}: {
  value: string | undefined
  select: (value: string) => void
  orientation: TabsOrientation
  /** Navigation can move focus with the arrows and wait for Enter to open a page. */
  activation?: "automatic" | "manual"
  /** A newly mounted navigation bar carries the indicator from the page it replaced. */
  previousValue?: string
  /** The scroller around the tabs, when they have one. */
  strip: RefObject<ScrollView | null>
  /** The room beside the tabs inside that scroller, both sides together. */
  inset?: number
}) {
  const views = useRef(new Map<string, View>())
  const [stops, setStops] = useState<readonly TabStop[]>([])
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({})
  // The tab keyboard focus moved to, when that is not the selection (a disabled tab).
  const [cursor, setCursor] = useState<string>()
  const pendingFocus = useRef<string | null>(null)
  const vertical = orientation === "vertical"
  const rtl = readingDirection() === "rtl"
  // Keys follow the order tabs appear in, as DOM order does on web. Until every tab is measured, use mount order.
  const ordered = stops.every((tab) => frames[tab.value])
    ? [...stops].sort((a, b) => position(a) - position(b))
    : stops
  function position(tab: TabStop) {
    const frame = frames[tab.value]!
    return vertical ? frame.y : rtl ? -frame.x : frame.x
  }
  const stop = cursor ?? rovingStop(ordered, value)

  // Focus a tab once it holds the tab stop; a request for any other tab waits for its own render.
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (target === null || target !== stop) return
    const frame = requestAnimationFrame(() => {
      focusControl(views.current.get(target) ?? null)
      pendingFocus.current = null
    })
    return () => cancelAnimationFrame(frame)
  }, [stop, value])

  const roving = tabsBehaviour.options(orientation, rtl ? "rtl" : "ltr")
  const keys = keyboardProps([...rovingKeysFor(roving)], (key) => {
    const next = rovingFocusForKey(ordered, stop, key, roving)
    if (next === undefined || next === stop) return
    pendingFocus.current = next
    const selected =
      activation === "manual"
        ? value
        : selectionAfterFocus(ordered, next, value)
    setCursor(selected === next ? undefined : next)
    if (selected !== undefined) select(selected)
  })

  const register = useCallback((tab: TabStop, view: View | null) => {
    if (view) views.current.set(tab.value, view)
    setStops((prev) => {
      const index = prev.findIndex((item) => item.value === tab.value)
      if (index === -1) return [...prev, tab]
      if (!!prev[index]!.disabled === !!tab.disabled) return prev
      return prev.map((item, i) => (i === index ? tab : item))
    })
  }, [])
  const unregister = useCallback((gone: string) => {
    views.current.delete(gone)
    setStops((prev) => prev.filter((item) => item.value !== gone))
  }, [])

  const list: TabList = {
    stop,
    register,
    unregister,
    measure: (tab, frame) =>
      setFrames((prev) => {
        const old = prev[tab]
        return old &&
          old.x === frame.x &&
          old.y === frame.y &&
          old.width === frame.width &&
          old.height === frame.height
          ? prev
          : { ...prev, [tab]: frame }
      }),
    // Pressing a tab focuses it, as on web, so the keys work after a click.
    pressed: (tab, focus) => {
      setCursor(undefined)
      if (focus && pressFocuses) {
        if (tab === stop) focusControl(views.current.get(tab) ?? null)
        else {
          pendingFocus.current = tab
          // If no render takes the request by the next frame (a controlled parent kept its value), drop it.
          requestAnimationFrame(() => {
            if (pendingFocus.current === tab) pendingFocus.current = null
          })
        }
      }
      select(tab)
    },
    blurred: (tab) => {
      if (pendingFocus.current === null && cursor === tab) setCursor(undefined)
    },
  }

  const active = value === undefined ? undefined : frames[value]
  const from = previousValue === undefined ? undefined : frames[previousValue]
  const waitingForStart =
    previousValue !== undefined &&
    !from &&
    stops.some((tab) => tab.value === previousValue)
  const visible = cursor ? frames[cursor] : active
  const scrollX = useRef(0)
  const [visibleWidth, setVisibleWidth] = useState(0)
  const reducedMotion = useReducedMotion()
  useLayoutEffect(() => {
    if (!strip.current || !visible || !visibleWidth) return
    const end = visible.x + visible.width + inset
    const x = Math.min(visible.x, Math.max(scrollX.current, end - visibleWidth))
    if (x !== scrollX.current)
      strip.current.scrollTo({
        x,
        animated: !reducedMotion && !keyboardInput(),
      })
  }, [visible, visibleWidth, reducedMotion, strip, inset])

  return {
    keys,
    list,
    /** Where the selected tab stands, once the indicator can be drawn. */
    active: waitingForStart ? undefined : active,
    /** The tab the indicator sets off from, when this row replaced another. */
    from,
    scroller: {
      onLayout: (event: LayoutChangeEvent) =>
        setVisibleWidth(event.nativeEvent.layout.width),
      onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollX.current = event.nativeEvent.contentOffset.x
      },
      scrollEventThrottle: 16,
    },
  }
}

/** One tab's part: the host props that make it a stop in its row. */
export function useTabStop(
  list: TabList,
  {
    value,
    disabled = false,
    focusOnPress = true,
  }: { value: string; disabled?: boolean; focusOnPress?: boolean }
) {
  const { register, unregister } = list
  const view = useRef<View | null>(null)
  useLayoutEffect(() => {
    register({ value, disabled }, view.current)
  }, [register, value, disabled])
  useLayoutEffect(() => () => unregister(value), [unregister, value])
  return {
    ref: (node: View | null) => {
      view.current = node
    },
    onLayout: ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
      list.measure(value, layout),
    focusable: rovingTabStop ? value === list.stop : undefined,
    onBlur: () => list.blurred(value),
    onPress: () => list.pressed(value, focusOnPress),
  }
}
