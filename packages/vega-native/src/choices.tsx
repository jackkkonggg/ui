import React, { useLayoutEffect, useRef, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  activates,
  pressedState,
  type ActivationKind,
} from "@jackkkonggg/vega-ui/activation"
import type {
  CheckboxCheckedState,
  CheckboxProps,
} from "@jackkkonggg/vega-ui/checkbox"
import { radioGroupBehaviour } from "@jackkkonggg/vega-ui/radio-group"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
} from "@jackkkonggg/vega-ui/roving"
import type { SwitchProps } from "@jackkkonggg/vega-ui/switch"
import type { ToggleProps } from "@jackkkonggg/vega-ui/toggle"
import { toggleGroupBehaviour } from "@jackkkonggg/vega-ui/toggle-group"
import {
  Animated,
  I18nManager,
  Platform,
  View,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { JoinedButtonGroup } from "./controls"
import { useDirection } from "./direction"
import { focusControl, invalidBorder, invalidOutline, macKeys } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"
import { ChoiceMark } from "./motion-parts"

export type Choice = { value: string; label: string; disabled?: boolean }
/**
 * Native extras on top of the Checkbox and Switch contracts: a visible `label` drawn beside the control (web composes
 * a separate `Label` instead) that also names it when `aria-label` is absent.
 */
type CheckProps = {
  label?: string
  hideLabel?: boolean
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
/** The shared keyboard model, applied to a Pressable, which on macOS presses on both Space and Enter by default. */
function activationKeyProps(kind: ActivationKind) {
  if (Platform.OS !== "macos") return {}
  return {
    keyDownEvents: [{ key: " " }, { key: "Enter" }],
    onKeyDown: (event: {
      nativeEvent: { key: string }
      preventDefault(): void
    }) => {
      if (!activates(kind, event.nativeEvent.key)) event.preventDefault()
    },
  }
}

/** A controlled or uncontrolled boolean-like state, as the contracts' `checked`/`defaultChecked` pairs describe. */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: boolean) => void) | undefined
) {
  const [own, setOwn] = useState(defaultValue)
  const current = value === undefined ? own : value
  return [
    current,
    (next: boolean) => {
      if (value === undefined) setOwn(next as T)
      onChange?.(next)
    },
  ] as const
}

function Check({
  kind,
  label,
  hideLabel,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  "aria-label": ariaLabel,
  testID,
  description,
  style,
  checkedColor,
  checkedForeground,
  invalid = false,
  trailing = false,
  size = "default",
}: CheckProps &
  CheckPresentation &
  Omit<CheckboxProps, "checked" | "defaultChecked"> & {
    kind: "switch" | "checkbox"
    checked?: CheckboxCheckedState
    defaultChecked?: CheckboxCheckedState
  }) {
  const p = usePalette()
  const [state, setState] = useControllable(
    checkedProp,
    defaultChecked,
    onCheckedChange
  )
  const indeterminate = state === "indeterminate"
  const checked = state === true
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
      accessibilityLabel={ariaLabel ?? label}
      accessibilityHint={description}
      {...activationKeyProps(kind)}
      focusOnPress
      onPress={() => setState(pressedState(state))}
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
      {!hideLabel && label !== undefined && (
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
  props: CheckboxProps & CheckProps & CheckPresentation
) {
  return <Check {...props} kind="checkbox" />
}
export function Switch(props: SwitchProps & CheckProps & CheckPresentation) {
  return <Check {...props} kind="switch" />
}
export function Toggle({
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  disabled,
  "aria-label": ariaLabel,
  testID,
  children,
  variant = "default",
  size = "default",
}: ToggleProps & { testID?: string }) {
  const [pressed, setPressed] = useControllable(
    pressedProp,
    defaultPressed,
    onPressedChange
  )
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
      active={pressed}
      accessibilityLabel={ariaLabel}
      accessibilityState={{ selected: pressed }}
      disabled={disabled}
      testID={testID}
      {...activationKeyProps("toggle")}
      focusOnPress
      onPress={() => setPressed(!pressed)}
    >
      {children}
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
/** Radio keys from the shared model, so they match web: all four arrows, wrapping, skipping disabled radios. */
function useRadioKeys(
  options: readonly Choice[],
  value: string,
  change: (next: string) => void
) {
  const refs = useRef(new Map<string, View>())
  const pendingFocus = useRef<string | null>(null)
  const roving = radioGroupBehaviour.options(undefined, useDirection())
  useLayoutEffect(() => {
    if (pendingFocus.current !== value) return
    const frame = requestAnimationFrame(() => {
      focusControl(refs.current.get(value) ?? null)
      pendingFocus.current = null
    })
    return () => cancelAnimationFrame(frame)
  }, [value])
  return {
    refs,
    keys: macKeys([...rovingKeysFor(roving)], (key) => {
      const next = rovingFocusForKey(options, value, key, roving)
      if (next === undefined || next === value) return
      if (Platform.OS === "macos") {
        pendingFocus.current = next
        // If no render takes the request by the next frame (a controlled parent kept its value), drop it.
        requestAnimationFrame(() => {
          if (pendingFocus.current === next) pendingFocus.current = null
        })
      }
      change(next)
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
    { refs, keys } = useRadioKeys(options, value, onValueChange)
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
          focusable={
            Platform.OS !== "macos" || item.value === rovingStop(options, value)
          }
          accessibilityHint={item.description}
          disabled={item.disabled}
          accessibilityState={{ checked: value === item.value }}
          onPress={() => {
            // Pressing focuses the radio, as on web, so the arrows work after a click.
            if (Platform.OS === "macos")
              focusControl(refs.current.get(item.value) ?? null)
            onValueChange(item.value)
          }}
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
    [tabStop, setTabStop] = useState(value[0] ?? options[0]?.value),
    direction = useDirection()
  const vertical = orientation === "vertical",
    items = options.map((o) => ({
      value: o.value,
      disabled: disabled || o.disabled,
    })),
    // Focus can rest on a disabled item, as on web, so it keeps the tab stop once reached.
    stop = items.some((o) => o.value === tabStop)
      ? tabStop
      : rovingStop(items, value[0]),
    roving = toggleGroupBehaviour.options(orientation, direction)
  function focusItem(key: string, option: string) {
    const target = rovingFocusForKey(items, option, key, roving)
    if (target === undefined) return
    setTabStop(target)
    focusControl(refs.current.get(target) ?? null)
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
              focusableWhenDisabled
              focusable={Platform.OS !== "macos" || o.value === stop}
              active={checked}
              framed={variant === "outline"}
              onFocus={() => setTabStop(o.value)}
              {...macKeys([...rovingKeysFor(roving)], (key) =>
                focusItem(key, o.value)
              )}
              onPress={() => {
                setTabStop(o.value)
                // Pressing focuses the item, as on web, so the arrows work after a click.
                if (Platform.OS === "macos")
                  focusControl(refs.current.get(o.value) ?? null)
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
