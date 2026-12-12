import React, { useLayoutEffect, useRef, useState } from "react"
import { colors, motionDuration, radii } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  I18nManager,
  Platform,
  ScrollView,
  View,
  type LayoutRectangle,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { JoinedButtonGroup } from "./controls"
import { focusControl, invalidBorder, invalidOutline, macKeys } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { ChoiceMark } from "./motion-parts"

export type Choice = { value: string; label: string; disabled?: boolean }
type CheckProps = {
  label: string
  hideLabel?: boolean
  checked: boolean
  onCheckedChange: (next: boolean) => void
  disabled?: boolean
  testID?: string
}
type CheckPresentation = {
  description?: string
  style?: ViewStyle
  checkedColor?: string
  checkedForeground?: string
  invalid?: boolean
  trailing?: boolean
  size?: "sm" | "default"
}
function Check({
  kind,
  indeterminate = false,
  label,
  hideLabel,
  checked,
  onCheckedChange,
  disabled,
  testID,
  description,
  style,
  checkedColor,
  checkedForeground,
  invalid = false,
  trailing = false,
  size = "default",
}: CheckProps &
  CheckPresentation & {
    kind: "switch" | "checkbox"
    indeterminate?: boolean
  }) {
  const p = usePalette()
  const toggle = kind === "switch"
  const fill = checkedColor ?? p.primary
  const small = toggle && size === "sm"
  const dark = p === colors.dark
  const travel = useMotionValue(
    checked ? (small ? 10 : 14) * (I18nManager.isRTL ? -1 : 1) : 0,
    motion.release,
    motion.spring
  )
  const tint = useMotionValue(Number(checked || indeterminate), motion.snap)
  return (
    <Action
      hitSlop={Platform.OS === "ios" ? 4 : undefined}
      testID={testID}
      disabled={disabled}
      accessibilityRole={kind}
      accessibilityState={{ checked: indeterminate ? "mixed" : checked }}
      accessibilityLabel={label}
      accessibilityHint={description}
      onPress={() => onCheckedChange(indeterminate || !checked)}
      style={{
        alignSelf: trailing ? "stretch" : "flex-start",
        flexDirection: trailing ? "row-reverse" : "row",
        justifyContent: trailing ? "space-between" : "flex-start",
        maxWidth: "100%",
        gap: toggle ? 8 : 12,
        minHeight: 16,
        borderWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
        alignItems: description ? "flex-start" : "center",
        ...(invalid && { outlineWidth: 0, borderColor: "transparent" }),
        ...style,
      }}
    >
      <Animated.View
        style={{
          marginTop: description ? 2 : 0,
          width: toggle ? (small ? 24 : 32) : 16,
          height: toggle ? (small ? 14 : 18.4) : 16,
          borderRadius: toggle ? 10 : radii.sm,
          borderWidth: 1,
          borderColor:
            (checked || indeterminate) && !toggle
              ? fill
              : invalid
                ? invalidBorder(p)
                : toggle
                  ? "transparent"
                  : p.input,
          ...(invalid && invalidOutline(p)),
          backgroundColor: tint.interpolate({
            inputRange: [0, 1],
            outputRange: [
              toggle ? p.input : dark ? p.foreground + "12" : "transparent",
              fill,
            ],
          }),
          justifyContent: "center",
          alignItems: toggle ? "flex-start" : "center",
        }}
      >
        {toggle ? (
          <Animated.View
            style={{
              transform: [{ translateX: travel }],
              width: small ? 12 : 16,
              height: small ? 12 : 16,
              borderRadius: 8,
              backgroundColor: tint.interpolate({
                inputRange: [0, 1],
                outputRange: [
                  dark ? p.foreground : p.background,
                  dark ? p["primary-foreground"] : p.background,
                ],
              }),
            }}
          />
        ) : (
          <ChoiceMark selected={checked || indeterminate}>
            <Icon
              name={indeterminate ? "minus" : "check"}
              size={14}
              color={checkedForeground ?? p["primary-foreground"]}
            />
          </ChoiceMark>
        )}
      </Animated.View>
      {!hideLabel && (
        <View style={{ flexShrink: 1, gap: description ? 4 : 0 }}>
          <Text
            accessible={false}
            type="label"
            style={{
              lineHeight: description || disabled ? 20 : 16,
              color: invalid ? p.destructive : p.foreground,
            }}
          >
            {label}
          </Text>
          {description && (
            <Text
              accessible={false}
              type="body-sm"
              style={{ color: p["muted-foreground"], lineHeight: 21 }}
            >
              {description}
            </Text>
          )}
        </View>
      )}
    </Action>
  )
}
export function Checkbox(
  props: CheckProps & CheckPresentation & { indeterminate?: boolean }
) {
  return <Check {...props} kind="checkbox" />
}
export function Switch(props: CheckProps & CheckPresentation) {
  return <Check {...props} kind="switch" />
}
export function Toggle({
  label,
  checked,
  onCheckedChange,
  disabled,
  testID,
  children,
  variant = "default",
  size = "default",
}: CheckProps & {
  children?: React.ReactNode
  variant?: "default" | "outline"
  size?: "sm" | "default" | "lg"
}) {
  return (
    <Action
      pressFeedback
      framed={variant === "outline"}
      style={{
        minHeight: size === "sm" ? 32 : size === "lg" ? 44 : 38,
        paddingHorizontal: size === "sm" ? 12 : size === "lg" ? 20 : 14,
        justifyContent: "center",
        borderRadius: radii.md,
        gap: 4,
      }}
      active={checked}
      accessibilityLabel={label}
      accessibilityState={{ selected: checked }}
      disabled={disabled}
      testID={testID}
      onPress={() => onCheckedChange(!checked)}
    >
      {children ?? label}
    </Action>
  )
}
type GroupProps = {
  label: string
  options: readonly Choice[]
  value: string
  onValueChange: (value: string) => void
  hideLabel?: boolean
}
type Orientation = "horizontal" | "vertical"
function useChoiceKeys(
  options: readonly Choice[],
  value: string,
  change: (next: string) => void,
  orientation?: Orientation
) {
  const refs = useRef(new Map<string, View>())
  const pendingFocus = useRef<string | null>(null)
  const enabled = options.filter((item) => !item.disabled)
  const arrows = [
    ...(orientation !== "vertical" ? ["ArrowLeft", "ArrowRight"] : []),
    ...(orientation !== "horizontal" ? ["ArrowUp", "ArrowDown"] : []),
  ]
  useLayoutEffect(() => {
    if (pendingFocus.current !== value) return
    const frame = requestAnimationFrame(() => {
      focusControl(refs.current.get(value) ?? null)
      pendingFocus.current = null
    })
    return () => cancelAnimationFrame(frame)
  }, [value])
  function select(next: string) {
    if (next !== value) {
      if (Platform.OS === "macos") pendingFocus.current = next
      change(next)
    }
  }
  return {
    refs,
    select,
    keys: macKeys([...arrows, "Home", "End"], (key) => {
      if (!enabled.length) return
      const index = enabled.findIndex((item) => item.value === value)
      const backwards = key === "ArrowLeft" || key === "ArrowUp"
      const nextIndex =
        key === "Home"
          ? 0
          : key === "End"
            ? enabled.length - 1
            : index === -1
              ? backwards
                ? enabled.length - 1
                : 0
              : (index + (backwards ? -1 : 1) + enabled.length) % enabled.length
      select(enabled[nextIndex].value)
    }),
  }
}
export function RadioIndicator({
  checked,
  invalid = false,
}: {
  checked: boolean
  invalid?: boolean
}) {
  const p = usePalette()
  const tint = useMotionValue(Number(checked), motion.snap)
  return (
    <Animated.View
      style={{
        width: 16,
        height: 16,
        borderWidth: 1,
        borderColor: tint.interpolate({
          inputRange: [0, 1],
          outputRange: [invalid ? invalidBorder(p) : p.input, p.primary],
        }),
        ...(invalid && invalidOutline(p)),
        backgroundColor: tint.interpolate({
          inputRange: [0, 1],
          outputRange: [
            p === colors.dark ? p.foreground + "12" : "transparent",
            p.primary,
          ],
        }),
        borderRadius: 9,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ChoiceMark selected={checked}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 5,
            backgroundColor: p["primary-foreground"],
          }}
        />
      </ChoiceMark>
    </Animated.View>
  )
}
export function RadioGroup({
  label,
  options,
  value,
  onValueChange,
  hideLabel,
  horizontal,
  hideOptionLabels,
  cards = false,
  invalid = false,
}: Omit<GroupProps, "options"> & {
  options: readonly (Choice & { description?: string })[]
  horizontal?: boolean
  hideOptionLabels?: boolean
  cards?: boolean
  invalid?: boolean
}) {
  const p = usePalette(),
    { refs, keys } = useChoiceKeys(options, value, onValueChange)
  return (
    <View
      style={{
        gap: 12,
        flexDirection: horizontal ? "row" : "column",
        flexWrap: horizontal ? "wrap" : undefined,
      }}
      {...keys}
    >
      {!hideLabel && <Text type="label">{label}</Text>}
      {options.map((item) => (
        <Action
          ref={(node) => {
            if (node) refs.current.set(item.value, node)
            else refs.current.delete(item.value)
          }}
          key={item.value}
          restingBackgroundColor={
            cards && value === item.value
              ? p.primary + (p === colors.dark ? "1a" : "0d")
              : undefined
          }
          style={{
            ...(invalid && { outlineWidth: 0 }),
            flexDirection: cards ? "row-reverse" : "row",
            justifyContent: cards ? "space-between" : "flex-start",
            borderColor: cards
              ? value === item.value
                ? p.primary + (p === colors.dark ? "33" : "4d")
                : p.border
              : "transparent",
            alignSelf: cards ? "stretch" : "flex-start",
            alignItems: item.description ? "flex-start" : "center",
            paddingHorizontal: cards ? 12 : 0,
            paddingVertical: cards ? 12 : 0,
            gap: 12,
            minHeight: 16,
            borderWidth: cards ? 1 : 0,
          }}
          hitSlop={Platform.OS === "ios" && !cards ? 6 : undefined}
          accessibilityRole="radio"
          accessibilityLabel={item.label}
          accessibilityHint={item.description}
          disabled={item.disabled}
          accessibilityState={{ checked: value === item.value }}
          onPress={() => onValueChange(item.value)}
        >
          <RadioIndicator checked={value === item.value} invalid={invalid} />
          {!hideOptionLabels && (
            <View style={{ flexShrink: 1, gap: 4 }}>
              <Text
                accessible={false}
                type="label"
                style={{
                  color: invalid ? p.destructive : p.foreground,
                  lineHeight: cards || item.description ? 20 : 16,
                }}
              >
                {item.label}
              </Text>
              {item.description && (
                <Text
                  accessible={false}
                  type="body-sm"
                  style={{ color: p["muted-foreground"], lineHeight: 20 }}
                >
                  {item.description}
                </Text>
              )}
            </View>
          )}
        </Action>
      ))}
    </View>
  )
}
function joinedStyle(
  index: number,
  count: number,
  vertical: boolean
): ViewStyle {
  const before = index > 0
  const after = index < count - 1
  if (vertical)
    return {
      ...(before && {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        marginTop: -1,
      }),
      ...(after && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
    }
  return {
    ...(before && {
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
      marginStart: -1,
    }),
    ...(after && { borderTopEndRadius: 0, borderBottomEndRadius: 0 }),
  }
}
export function ButtonGroup({
  children,
  style,
  orientation = "horizontal",
}: {
  children: React.ReactNode
  style?: ViewStyle
  orientation?: Orientation
}) {
  const items = React.Children.toArray(children)
  const vertical = style?.flexDirection
    ? style.flexDirection === "column"
    : orientation === "vertical"
  return (
    <View
      style={[
        {
          flexDirection: vertical ? "column" : "row",
          alignItems: "stretch",
          maxWidth: "100%",
        },
        style,
      ]}
    >
      {items.map((item, index) => (
        <JoinedButtonGroup.Provider
          key={React.isValidElement(item) ? item.key : index}
          value={joinedStyle(index, items.length, vertical)}
        >
          {item}
        </JoinedButtonGroup.Provider>
      ))}
    </View>
  )
}
type ToggleGroupOption = Choice & {
  content?: React.ReactNode
  accessibilityLabel?: string
  style?: ViewStyle
}
export function ToggleGroup({
  label,
  options,
  value,
  onValueChange,
  hideLabel = false,
  multiple = false,
  orientation = "horizontal",
  spacing = 2,
  variant = "default",
  size = "default",
  disabled = false,
}: {
  label: string
  options: readonly ToggleGroupOption[]
  value: readonly string[]
  onValueChange: (next: string[]) => void
  hideLabel?: boolean
  multiple?: boolean
  orientation?: "horizontal" | "vertical"
  spacing?: number
  variant?: "default" | "outline"
  size?: "sm" | "default" | "lg"
  disabled?: boolean
}) {
  const refs = useRef(new Map<string, View>()),
    [tabStop, setTabStop] = useState(value[0] ?? options[0]?.value)
  const vertical = orientation === "vertical",
    enabled = options.filter((o) => !o.disabled),
    first = enabled.some((o) => o.value === tabStop)
      ? tabStop
      : enabled[0]?.value
  const backward = vertical ? "ArrowUp" : "ArrowLeft",
    forward = vertical ? "ArrowDown" : "ArrowRight"
  function focusItem(key: string, option: string) {
    const current = enabled.findIndex((o) => o.value === option)
    const target =
      key === "Home"
        ? enabled[0]
        : key === "End"
          ? enabled.at(-1)
          : enabled[
              (current + (key === backward ? -1 : 1) + enabled.length) %
                enabled.length
            ]
    if (target) {
      setTabStop(target.value)
      focusControl(refs.current.get(target.value) ?? null)
    }
  }
  return (
    <View style={{ gap: 6, alignSelf: "center", maxWidth: "100%" }}>
      {!hideLabel && <Text type="label-strong">{label}</Text>}
      <View
        accessibilityLabel={label}
        style={{
          flexDirection: vertical ? "column" : "row",
          flexWrap: "wrap",
          gap: spacing * 4,
          alignItems: vertical ? "stretch" : "center",
        }}
      >
        {options.map((o, i) => {
          const checked = value.includes(o.value),
            blocked = disabled || o.disabled,
            joined = spacing === 0
          const corner = joined ? joinedStyle(i, options.length, vertical) : {}
          return (
            <Action
              key={o.value}
              ref={(el) => {
                if (el) refs.current.set(o.value, el)
                else refs.current.delete(o.value)
              }}
              accessibilityLabel={o.accessibilityLabel ?? o.label}
              accessibilityState={{ selected: checked }}
              disabled={blocked}
              focusable={
                !blocked && (Platform.OS !== "macos" || o.value === first)
              }
              active={checked}
              framed={variant === "outline"}
              onFocus={() => setTabStop(o.value)}
              {...macKeys([forward, backward, "Home", "End"], (key) =>
                focusItem(key, o.value)
              )}
              onPress={() => {
                setTabStop(o.value)
                onValueChange(
                  checked
                    ? value.filter((v) => v !== o.value)
                    : multiple
                      ? options
                          .filter(
                            (item) =>
                              item.value === o.value ||
                              value.includes(item.value)
                          )
                          .map((item) => item.value)
                      : [o.value]
                )
              }}
              style={{
                minHeight: size === "sm" ? 32 : size === "lg" ? 44 : 38,
                minWidth: size === "sm" ? 32 : size === "lg" ? 44 : 38,
                paddingHorizontal: joined
                  ? 8
                  : size === "sm"
                    ? 12
                    : size === "lg"
                      ? 20
                      : 14,
                justifyContent: "center",
                borderRadius: radii.md,
                gap: 4,
                ...corner,
                ...o.style,
              }}
            >
              {o.content ?? (
                <Text
                  accessible={false}
                  type="label"
                  style={{
                    fontSize: size === "sm" ? 12 : size === "lg" ? 16 : 14,
                  }}
                >
                  {o.label}
                </Text>
              )}
            </Action>
          )
        })}
      </View>
    </View>
  )
}
type TabOption = Choice & {
  icon?: React.ReactNode
  startIcon?: (color: string) => React.ReactNode
}
type TabVariant = "default" | "line"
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
export function Tabs({
  label,
  options,
  value,
  onValueChange,
  children,
  stretch = false,
  variant = "default",
  orientation = "horizontal",
  testID,
}: Omit<GroupProps, "options"> & {
  options: readonly TabOption[]
  stretch?: boolean
  variant?: TabVariant
  orientation?: Orientation
  children?: React.ReactNode
  testID?: string
}) {
  const p = usePalette()
  const { refs, keys, select } = useChoiceKeys(
    options,
    value,
    onValueChange,
    orientation
  )
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({})
  const [hovered, setHovered] = useState<string | null>(null)
  const active = frames[value]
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
  const vertical = orientation === "vertical"
  const line = variant === "line"
  const selectedValue = options.some(
    (item) => !item.disabled && item.value === value
  )
    ? value
    : options.find((item) => !item.disabled)?.value
  const list = (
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
        {active && (
          <TabIndicator
            key={orientation}
            value={value}
            frame={active}
            vertical={vertical}
            line={line}
            testID={testID && testID + "-indicator"}
          />
        )}
        {options.map((item) => {
          const selected = item.value === value
          const color =
            selected || (!item.disabled && hovered === item.value)
              ? p.foreground
              : p["muted-foreground"]
          return (
            <Action
              key={item.value}
              ref={(node) => {
                if (node) refs.current.set(item.value, node)
                else refs.current.delete(item.value)
              }}
              onLayout={({ nativeEvent: { layout } }) =>
                setFrames((prev) => {
                  const old = prev[item.value]
                  return old &&
                    old.x === layout.x &&
                    old.y === layout.y &&
                    old.width === layout.width &&
                    old.height === layout.height
                    ? prev
                    : { ...prev, [item.value]: layout }
                })
              }
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected }}
              disabled={item.disabled}
              focusable={
                Platform.OS === "macos"
                  ? item.value === selectedValue
                  : undefined
              }
              testID={testID && testID + "-" + item.value}
              onHoverIn={() => setHovered(item.value)}
              onHoverOut={() =>
                setHovered((current) =>
                  current === item.value ? null : current
                )
              }
              onPress={() => select(item.value)}
              style={{
                minHeight: 30,
                flexShrink: stretch || vertical ? 1 : 0,
                flexGrow: stretch && !vertical ? 1 : 0,
                flexBasis: stretch && !vertical ? 0 : undefined,
                backgroundColor: "transparent",
                gap: 6,
                justifyContent: vertical ? "flex-start" : "center",
                paddingHorizontal: 8,
                paddingVertical: 0,
              }}
            >
              {item.startIcon?.(color)}
              {item.icon ?? (
                <Text accessible={false} type="label" style={{ color }}>
                  {item.label}
                </Text>
              )}
            </Action>
          )
        })}
      </View>
    </View>
  )
  return (
    <View
      style={{
        gap: 8,
        flexDirection: vertical ? "row" : "column",
        maxWidth: "100%",
      }}
    >
      {vertical || stretch ? (
        list
      ) : (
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
          {list}
        </ScrollView>
      )}
      {children && (
        <View style={vertical ? { flex: 1 } : undefined}>{children}</View>
      )}
    </View>
  )
}
