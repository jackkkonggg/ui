import React from "react"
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
import type { SwitchProps } from "@jackkkonggg/vega-ui/switch"
import type { ToggleProps } from "@jackkkonggg/vega-ui/toggle"
import {
  Animated,
  I18nManager,
  Platform,
  View,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { useControllableState } from "./controllable"
import { JoinedButtonGroup, joinedStyle } from "./controls"
import { useFieldControl } from "./field"
import { invalidBorder, invalidOutline } from "./focus"
import { Icon, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"
import { ChoiceMark } from "./motion-parts"

type Orientation = "horizontal" | "vertical"

export type Choice = { value: string; label: string; disabled?: boolean }
/**
 * Native styling on top of the Checkbox and Switch contracts. Labels and descriptions compose around the control in a
 * `Field`, as on web, which names the control and lets a press on its label toggle it.
 */
type CheckPresentation = {
  testID?: string
  style?: ViewStyle
  checkedColor?: string
  checkedForeground?: string
  "aria-invalid"?: boolean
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

function Check({
  kind,
  id,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  "aria-label": ariaLabel,
  testID,
  style,
  checkedColor,
  checkedForeground,
  "aria-invalid": ariaInvalid = false,
  size = "default",
}: CheckPresentation &
  Omit<CheckboxProps, "checked" | "defaultChecked"> & {
    kind: "switch" | "checkbox"
    checked?: CheckboxCheckedState
    defaultChecked?: CheckboxCheckedState
  }) {
  const p = usePalette()
  const [state, setState] = useControllableState<CheckboxCheckedState>(
    checkedProp,
    defaultChecked,
    onCheckedChange && ((next) => onCheckedChange(next === true))
  )
  const indeterminate = state === "indeterminate"
  const checked = state === true
  const field = useFieldControl(id, {
    disabled: !!disabled,
    checked,
    activate: () => setState(pressedState(state)),
  })
  const invalid = ariaInvalid || field.invalid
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
      accessibilityLabel={ariaLabel ?? field.label}
      accessibilityHint={field.hint}
      {...activationKeyProps(kind)}
      focusOnPress
      onPress={() => setState(pressedState(state))}
      style={{
        alignSelf: "flex-start",
        minHeight: 16,
        borderWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
        ...(invalid && { outlineWidth: 0, borderColor: "transparent" }),
        ...style,
      }}
    >
      <Animated.View
        style={{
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
    </Action>
  )
}
export function Checkbox(props: CheckboxProps & CheckPresentation) {
  return <Check {...props} kind="checkbox" />
}
export function Switch(props: SwitchProps & CheckPresentation) {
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
  const [pressed, setPressed] = useControllableState(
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
