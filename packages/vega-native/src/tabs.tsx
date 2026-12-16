/**
 * React Native host for the Tabs contract (`@jackkkonggg/vega-ui/tabs`). Draws with native views, measures tabs with
 * `onLayout` to place the travelling indicator, and handles macOS keys with `keyboardProps`. Which tab a key focuses and
 * selects comes from the shared model, so it matches the web host.
 */
import React, {
  createContext,
  Fragment,
  isValidElement,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { colors, motionDuration, radii } from "@jackkkonggg/vega-tokens"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
  selectionAfterFocus,
  type RovingItem as TabStop,
} from "@jackkkonggg/vega-ui/roving"
import {
  tabsBehaviour,
  type TabsContentProps,
  type TabsListProps,
  type TabsOrientation,
  type TabsProps,
  type TabsTriggerProps,
} from "@jackkkonggg/vega-ui/tabs"
import {
  Animated,
  Platform,
  ScrollView,
  View,
  type LayoutRectangle,
} from "react-native"

import { Action } from "./action"
import { useDirection } from "./direction"
import { focusControl } from "./focus"
import { Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { motion, useReducedMotion } from "./motion"

type TabsState = {
  value: string | undefined
  select: (value: string) => void
  orientation: TabsOrientation
}
const TabsContext = createContext<TabsState | null>(null)

type ListState = {
  variant: NonNullable<TabsListProps["variant"]>
  stretch: boolean
  testID?: string
  stop: string | undefined
  register: (stop: TabStop, view: View | null) => void
  unregister: (value: string) => void
  measure: (value: string, frame: LayoutRectangle) => void
  pressed: (value: string) => void
  blurred: (value: string) => void
}
const ListContext = createContext<ListState | null>(null)

function useTabs() {
  const tabs = use(TabsContext)
  if (!tabs) throw new Error("Tabs parts must be inside <Tabs>.")
  return tabs
}

export function Tabs({
  value: controlled,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  children,
}: TabsProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const value = controlled ?? uncontrolled
  const select = (next: string) => {
    if (next === value) return
    if (controlled === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }
  return (
    <TabsContext value={{ value, select, orientation }}>
      <View
        style={{
          gap: 8,
          flexDirection: orientation === "vertical" ? "row" : "column",
          maxWidth: "100%",
        }}
      >
        {children}
      </View>
    </TabsContext>
  )
}

export function TabsList({
  variant = "default",
  "aria-label": label,
  stretch = false,
  testID,
  children,
}: TabsListProps & {
  /** Share the row equally between tabs instead of scrolling a strip. */
  stretch?: boolean
  testID?: string
}) {
  const p = usePalette()
  const { value, select, orientation } = useTabs()
  const views = useRef(new Map<string, View>())
  const [stops, setStops] = useState<readonly TabStop[]>([])
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({})
  // The tab keyboard focus moved to, when that is not the selection (a disabled tab).
  const [cursor, setCursor] = useState<string>()
  const pendingFocus = useRef<string | null>(null)
  const vertical = orientation === "vertical"
  const line = variant === "line"
  const rtl = useDirection() === "rtl"
  // Keys follow the order tabs appear in, as DOM order does on web. Until every tab is measured, use mount order.
  const ordered = stops.every((tab) => frames[tab.value])
    ? [...stops].sort((a, b) => position(a) - position(b))
    : stops
  function position(tab: TabStop) {
    const frame = frames[tab.value]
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
    const selected = selectionAfterFocus(ordered, next, value)
    setCursor(selected === next ? undefined : next)
    if (selected !== undefined) select(selected)
  })

  const register = useCallback((tab: TabStop, view: View | null) => {
    if (view) views.current.set(tab.value, view)
    setStops((prev) => {
      const index = prev.findIndex((item) => item.value === tab.value)
      if (index === -1) return [...prev, tab]
      if (!!prev[index].disabled === !!tab.disabled) return prev
      return prev.map((item, i) => (i === index ? tab : item))
    })
  }, [])
  const unregister = useCallback((gone: string) => {
    views.current.delete(gone)
    setStops((prev) => prev.filter((item) => item.value !== gone))
  }, [])

  const list: ListState = {
    variant,
    stretch,
    testID,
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
    pressed: (tab) => {
      setCursor(undefined)
      if (Platform.OS === "macos") {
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
  const strip = useRef<ScrollView>(null)
  const scrollX = useRef(0)
  const [visibleWidth, setVisibleWidth] = useState(0)
  const reducedMotion = useReducedMotion()
  useLayoutEffect(() => {
    if (!strip.current || !active || !visibleWidth) return
    // Include the tab list's three-point inset at both edges.
    const end = active.x + active.width + 6
    const x = Math.min(active.x, Math.max(scrollX.current, end - visibleWidth))
    if (x !== scrollX.current)
      strip.current.scrollTo({ x, animated: !reducedMotion })
  }, [active, visibleWidth, reducedMotion])

  const tablist = (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testID}
      style={{
        alignSelf: stretch && !vertical ? "stretch" : "flex-start",
        maxWidth: stretch || vertical ? "100%" : undefined,
        padding: 3,
        borderRadius: line ? 0 : radii.lg,
        backgroundColor: line ? "transparent" : p.muted,
      }}
    >
      <View
        {...keys}
        style={{
          flexDirection: vertical ? "column" : "row",
          gap: line ? 4 : 0,
        }}
      >
        {active && value !== undefined && (
          <TabIndicator
            key={orientation}
            value={value}
            frame={active}
            vertical={vertical}
            line={line}
            testID={testID && testID + "-indicator"}
          />
        )}
        <ListContext value={list}>{children}</ListContext>
      </View>
    </View>
  )
  if (vertical || stretch) return tablist
  return (
    <ScrollView
      ref={strip}
      onLayout={(event) => setVisibleWidth(event.nativeEvent.layout.width)}
      onScroll={(event) => {
        scrollX.current = event.nativeEvent.contentOffset.x
      }}
      scrollEventThrottle={16}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
    >
      {tablist}
    </ScrollView>
  )
}

export function TabsTrigger({
  value,
  disabled = false,
  "aria-label": label,
  children,
}: Omit<TabsTriggerProps, "children"> & {
  /** Strings are drawn in the tab's colour. A function receives that colour for icons and badges. */
  children?: ReactNode | ((color: string) => ReactNode)
}) {
  const p = usePalette()
  const tabs = useTabs()
  const list = use(ListContext)
  if (!list) throw new Error("TabsTrigger must be inside <TabsList>.")
  const { register, unregister } = list
  const view = useRef<View | null>(null)
  const [hovered, setHovered] = useState(false)
  useLayoutEffect(() => {
    register({ value, disabled }, view.current)
  }, [register, value, disabled])
  useLayoutEffect(() => () => unregister(value), [unregister, value])
  const vertical = tabs.orientation === "vertical"
  const selected = value === tabs.value
  const color =
    selected || (!disabled && hovered) ? p.foreground : p["muted-foreground"]
  const content = typeof children === "function" ? children(color) : children
  return (
    <Action
      ref={(node) => {
        view.current = node
      }}
      onLayout={({ nativeEvent: { layout } }) => list.measure(value, layout)}
      accessibilityRole="tab"
      accessibilityLabel={label ?? textOf(content)}
      accessibilityState={{ selected }}
      disabled={disabled}
      focusableWhenDisabled
      focusable={Platform.OS === "macos" ? value === list.stop : undefined}
      testID={list.testID && list.testID + "-" + value}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onBlur={() => list.blurred(value)}
      onPress={() => list.pressed(value)}
      style={{
        minHeight: 30,
        flexShrink: list.stretch || vertical ? 1 : 0,
        flexGrow: list.stretch && !vertical ? 1 : 0,
        flexBasis: list.stretch && !vertical ? 0 : undefined,
        backgroundColor: "transparent",
        gap: 6,
        justifyContent: vertical ? "flex-start" : "center",
        paddingHorizontal: 8,
        paddingVertical: 0,
      }}
    >
      {colored(content, color)}
    </Action>
  )
}

export function TabsContent({ value, children }: TabsContentProps) {
  const tabs = useTabs()
  if (tabs.value !== value) return null
  return (
    <View style={tabs.orientation === "vertical" ? { flex: 1 } : undefined}>
      {children}
    </View>
  )
}

/** The plain text in a tab's content, used as its accessible name. Text inside other components is left out. */
function textOf(node: ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") return String(node)
  const parts = Array.isArray(node)
    ? node.map(textOf)
    : isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
      ? [textOf(node.props.children)]
      : []
  return parts.filter(Boolean).join(" ") || undefined
}

function colored(node: ReactNode, color: string): ReactNode {
  if (typeof node === "string" || typeof node === "number")
    return (
      <Text accessible={false} type="label" style={{ color }}>
        {node}
      </Text>
    )
  if (Array.isArray(node))
    return node.map((child, index) => (
      <Fragment key={index}>{colored(child, color)}</Fragment>
    ))
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment)
    return colored(node.props.children, color)
  return node
}

const tabEasing = motion.ease
function TabIndicator({
  value,
  frame,
  vertical,
  line,
  testID,
}: {
  value: string
  frame: LayoutRectangle
  vertical: boolean
  line: boolean
  testID?: string
}) {
  const p = usePalette()
  const targetOffset = vertical ? frame.y : frame.x
  const targetLength = vertical ? frame.height : frame.width
  const [offset] = useState(() => new Animated.Value(targetOffset))
  const [length] = useState(() => new Animated.Value(targetLength))
  const previous = useRef(value)
  const reduceMotion = useReducedMotion()
  useLayoutEffect(() => {
    const selectionChanged = previous.current !== value
    previous.current = value
    if (reduceMotion || !selectionChanged) {
      offset.setValue(targetOffset)
      length.setValue(targetLength)
      return
    }
    const animation = Animated.parallel([
      Animated.timing(offset, {
        toValue: targetOffset,
        duration: motionDuration.ui,
        easing: tabEasing,
        useNativeDriver: false,
      }),
      Animated.timing(length, {
        toValue: targetLength,
        duration: motionDuration.snap,
        easing: tabEasing,
        useNativeDriver: false,
      }),
    ])
    animation.start()
    return () => animation.stop()
  }, [targetOffset, targetLength, value, reduceMotion, offset, length])
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      testID={testID}
      style={[
        { position: "absolute" },
        line
          ? { backgroundColor: p.foreground }
          : {
              backgroundColor:
                p === colors.dark ? p.foreground + "0b" : p.background,
              borderWidth: 1,
              borderColor: p === colors.dark ? p.input : "transparent",
              borderRadius: radii.sm,
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.08,
              shadowRadius: 2,
            },
        vertical
          ? {
              top: 0,
              left: line ? frame.x + frame.width + 1 : frame.x,
              width: line ? 2 : frame.width,
              height: length,
              transform: [{ translateY: offset }],
            }
          : {
              left: 0,
              top: line ? frame.y + frame.height + 2 : frame.y,
              width: length,
              height: line ? 2 : frame.height,
              transform: [{ translateX: offset }],
            },
      ]}
    />
  )
}
