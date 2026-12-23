/**
 * React Native host for the Tabs contract (`@jackkkonggg/vega-ui/tabs`). Draws with native views, measures tabs with
 * `onLayout` to place the travelling indicator, and handles macOS keys with `keyboardProps`. Which tab a key focuses and
 * selects comes from the shared model, so it matches the web host.
 */
import { createContext, use, useLayoutEffect, useRef, useState } from "react"
import { colors, controlHeights, spacing } from "@jackkkonggg/vega-tokens"
import type {
  TabsContentProps,
  TabsListProps,
  TabsOrientation,
  TabsProps,
  TabsTriggerProps,
} from "@jackkkonggg/vega-ui/tabs"
import {
  Animated,
  ScrollView,
  View,
  type LayoutRectangle,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { controlHeight } from "./controls"
import { Foreground, Text, textOf, textRuns, usePalette } from "./foundations"
import { motion, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"
import { useControlRadii } from "./radius"
import { useTabList, useTabStop, type TabList } from "./tab-list"

type TabsState = {
  value: string | undefined
  select: (value: string) => void
  orientation: TabsOrientation
}
const TabsContext = createContext<TabsState | null>(null)

type ListState = TabList & { stretch: boolean; testID?: string }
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
  activation = "automatic",
  previousValue,
  gap,
  style,
  testID,
  children,
}: TabsListProps & {
  /** Share the row equally between tabs instead of scrolling a strip. */
  stretch?: boolean
  /** Navigation can move focus with the arrows and wait for Enter to open a page. */
  activation?: "automatic" | "manual"
  /** A newly mounted navigation bar carries the indicator from the page it replaced. */
  previousValue?: string
  gap?: number
  style?: ViewStyle
  testID?: string
}) {
  const p = usePalette()
  const radii = useControlRadii()
  const { value, select, orientation } = useTabs()
  const vertical = orientation === "vertical"
  const line = variant === "line"
  const strip = useRef<ScrollView>(null)
  const { keys, list, active, from, scroller } = useTabList({
    value,
    select,
    orientation,
    activation,
    previousValue,
    strip,
    // The tab list's inset at both edges.
    inset: 2 * spacing.xs,
  })

  const tablist = (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testID}
      style={{
        alignSelf: stretch ? "stretch" : "flex-start",
        maxWidth: stretch || vertical ? "100%" : undefined,
        padding: spacing.xs,
        borderRadius: line ? 0 : radii.lg,
        backgroundColor: line ? "transparent" : p.muted,
        ...style,
      }}
    >
      <View
        {...keys}
        style={{
          flexDirection: vertical ? "column" : "row",
          gap: gap ?? (line ? 4 : 0),
        }}
      >
        {active && value !== undefined && (
          <TabIndicator
            key={orientation}
            value={value}
            frame={active}
            from={from}
            vertical={vertical}
            line={line}
            testID={testID && testID + "-indicator"}
          />
        )}
        <ListContext value={{ ...list, stretch, testID }}>
          {children}
        </ListContext>
      </View>
    </View>
  )
  if (vertical || stretch) return tablist
  return (
    <ScrollView
      ref={strip}
      {...scroller}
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
  testID,
  style,
  onIntent,
  focusOnPress = true,
}: TabsTriggerProps & {
  /** Disable when the newly mounted panel takes focus, such as a search field. */
  focusOnPress?: boolean
  testID?: string
  style?: ViewStyle
  onIntent?: () => void
}) {
  const p = usePalette()
  const tabs = useTabs()
  const list = use(ListContext)
  if (!list) throw new Error("TabsTrigger must be inside <TabsList>.")
  const stop = useTabStop(list, { value, disabled, focusOnPress })
  const [hovered, setHovered] = useState(false)
  const vertical = tabs.orientation === "vertical"
  const selected = value === tabs.value
  const color =
    selected || (!disabled && hovered) ? p.foreground : p["muted-foreground"]
  return (
    <Action
      {...stop}
      accessibilityRole="tab"
      accessibilityLabel={label ?? textOf(children)}
      accessibilityState={{ selected }}
      disabled={disabled}
      focusableWhenDisabled
      testID={testID ?? (list.testID && list.testID + "-" + value)}
      onFocus={onIntent}
      onHoverIn={() => {
        setHovered(true)
        onIntent?.()
      }}
      onHoverOut={() => setHovered(false)}
      style={{
        minHeight: controlHeight(controlHeights.default) - 2 * spacing.xs,
        flexShrink: list.stretch || vertical ? 1 : 0,
        flexGrow: list.stretch && !vertical ? 1 : 0,
        flexBasis: list.stretch && !vertical ? 0 : undefined,
        backgroundColor: "transparent",
        gap: 6,
        justifyContent: vertical ? "flex-start" : "center",
        paddingHorizontal: 8,
        paddingVertical: 0,
        ...style,
      }}
    >
      <Foreground color={color} iconSize={16}>
        {textRuns(children, (text) => (
          <Text accessible={false} type="label">
            {text}
          </Text>
        ))}
      </Foreground>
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

function TabIndicator({
  value,
  frame,
  from,
  vertical,
  line,
  testID,
}: {
  value: string
  frame: LayoutRectangle
  from?: LayoutRectangle
  vertical: boolean
  line: boolean
  testID?: string
}) {
  const p = usePalette()
  const targetOffset = vertical ? frame.y : frame.x
  const radii = useControlRadii()
  const targetLength = vertical ? frame.height : frame.width
  const start = from ?? frame
  const [offset] = useState(
    () => new Animated.Value(vertical ? start.y : start.x)
  )
  const [length] = useState(
    () => new Animated.Value(vertical ? start.height : start.width)
  )
  const previous = useRef(from ? undefined : value)
  const reduceMotion = useReducedMotion()
  useLayoutEffect(() => {
    const selectionChanged = previous.current !== value
    previous.current = value
    if (reduceMotion || !selectionChanged || keyboardInput()) {
      offset.setValue(targetOffset)
      length.setValue(targetLength)
      return
    }
    const animation = Animated.parallel([
      Animated.timing(offset, {
        toValue: targetOffset,
        duration: motion.ui,
        easing: motion.ease,
        useNativeDriver: false,
      }),
      Animated.timing(length, {
        toValue: targetLength,
        duration: motion.snap,
        easing: motion.ease,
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
              top: offset,
              left: line ? frame.x + frame.width + 1 : frame.x,
              width: line ? 2 : frame.width,
              height: length,
            }
          : {
              left: offset,
              top: line ? frame.y + frame.height + 2 : frame.y,
              width: length,
              height: line ? 2 : frame.height,
            },
      ]}
    />
  )
}
