import React, { useContext } from "react"
import { colors } from "@jackkkonggg/vega-tokens"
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
import { Animated, View, type ViewStyle } from "react-native"

import { Action } from "./action"
import { useControllableState } from "./controllable"
import { JoinedButtonGroup, joinedStyle } from "./controls"
import { useDirection } from "./direction"
import { useChoiceField } from "./field"
import { invalidBorder, invalidOutline, scaleAlpha } from "./focus"
import { usePalette } from "./foundations"
import { JoinedEdge, useJoinedEdges, useSplitHalves } from "./joined-edge"
import { pressKeyFilter } from "./keys"
import { MorphIcon } from "./morph-icon"
import { motion, useMotionValue, usePressScale } from "./motion"
import { ChoiceMark } from "./motion-parts"
import { useControlRadii } from "./radius"
import { ToggleFace } from "./toggle-face"

type Orientation = "horizontal" | "vertical"

export type Choice = { value: string; label: string; disabled?: boolean }
/**
 * Native styling on top of the Checkbox and Switch contracts. Labels and descriptions compose around the control in a
 * `Field`, as on web, which names the control and lets a press on its label toggle it.
 */
type CheckPresentation = {
  testID?: string
  style?: ViewStyle
  "aria-invalid"?: boolean
  size?: "sm" | "default"
}
/** The shared keyboard model, applied to a Pressable's own key presses. */
const activationKeyProps = (kind: ActivationKind) =>
  pressKeyFilter((key) => activates(kind, key))

const switchSize = {
  sm: { width: 24, height: 14 },
  default: { width: 32, height: 18.4 },
}

export function SwitchSkeleton({
  size = "default",
}: {
  size?: keyof typeof switchSize
}) {
  const p = usePalette()
  return (
    <View
      style={{
        ...switchSize[size],
        backgroundColor: p.muted,
        borderRadius: 10,
      }}
    />
  )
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
  "aria-invalid": ariaInvalid = false,
  size = "default",
}: CheckPresentation &
  Omit<CheckboxProps, "checked" | "defaultChecked"> & {
    kind: "switch" | "checkbox"
    checked?: CheckboxCheckedState
    defaultChecked?: CheckboxCheckedState
  }) {
  const p = usePalette()
  const radii = useControlRadii()
  const [state, setState] = useControllableState<CheckboxCheckedState>(
    checkedProp,
    defaultChecked,
    onCheckedChange && ((next) => onCheckedChange(next === true))
  )
  const indeterminate = state === "indeterminate"
  const checked = state === true
  const field = useChoiceField(
    id,
    {
      disabled: !!disabled,
      checked,
      activate: () => setState(pressedState(state)),
    },
    ariaInvalid
  )
  const { focused, invalid, setFocus } = field
  const toggle = kind === "switch"
  const direction = useDirection()
  const fill = p.primary
  const small = toggle && size === "sm"
  const dark = p === colors.dark
  const travel = useMotionValue(
    toggle && checked ? (small ? 10 : 14) * (direction === "rtl" ? -1 : 1) : 0,
    motion.release,
    motion.spring
  )
  const tint = useMotionValue(Number(checked || indeterminate), motion.snap)
  return (
    <Action
      hitSlop={4}
      testID={testID}
      disabled={disabled}
      accessibilityRole={kind}
      accessibilityState={{ checked: indeterminate ? "mixed" : checked }}
      accessibilityLabel={ariaLabel ?? field.label}
      accessibilityHint={field.hint}
      {...activationKeyProps(kind)}
      onFocusVisibleChange={setFocus}
      focusOnPress
      onPress={() => setState(pressedState(state))}
      style={{
        alignSelf: "flex-start",
        minHeight: toggle && small ? 14 : 16,
        borderRadius: toggle ? 10 : radii.sm,
        backgroundColor: "transparent",
        borderWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
        ...(field.hideOutline && { outlineWidth: 0 }),
        ...(invalid && { borderColor: "transparent" }),
        ...style,
      }}
    >
      <Animated.View
        style={{
          ...(toggle
            ? switchSize[small ? "sm" : "default"]
            : { width: 16, height: 16 }),
          borderRadius: toggle ? 10 : radii.sm,
          borderWidth: 1,
          borderColor:
            focused && !invalid
              ? p.ring
              : (checked || indeterminate) && !toggle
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
              toggle
                ? dark
                  ? scaleAlpha(p.input, 0.8)
                  : p.input
                : dark
                  ? p.foreground + "12"
                  : "transparent",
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
              marginStart: 1,
              width: small ? 10 : 14,
              height: small ? 10 : 14,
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
            <MorphIcon
              name="minus-check"
              active={!indeterminate}
              size={14}
              color={p["primary-foreground"]}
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
    <ToggleFace
      size={size}
      variant={variant}
      pressed={pressed}
      numberOfLines={1}
      pressFeedback
      accessibilityLabel={ariaLabel}
      disabled={disabled}
      testID={testID}
      {...activationKeyProps("toggle")}
      onPress={() => setPressed(!pressed)}
    >
      {children}
    </ToggleFace>
  )
}
type ButtonGroupProps = {
  children: React.ReactNode
  style?: ViewStyle
  orientation?: Orientation
}

function JoinedButtons({
  children,
  style,
  orientation = "horizontal",
  scale,
}: ButtonGroupProps & { scale?: Animated.Value }) {
  const edge = useJoinedEdges()
  const items = React.Children.toArray(children)
  const vertical = style?.flexDirection
    ? style.flexDirection === "column"
    : orientation === "vertical"
  return (
    <Animated.View
      style={[
        {
          flexDirection: vertical ? "column" : "row",
          alignItems: "stretch",
          maxWidth: "100%",
        },
        scale && { transform: [{ scale }] },
        style,
      ]}
    >
      {items.map((item, index) => (
        <JoinedButtonGroup.Provider
          key={React.isValidElement(item) ? item.key : index}
          value={
            items.length > 1
              ? joinedStyle(index, items.length, vertical)
              : undefined
          }
        >
          <JoinedEdge.Provider value={edge(index, vertical)}>
            {item}
          </JoinedEdge.Provider>
        </JoinedButtonGroup.Provider>
      ))}
    </Animated.View>
  )
}

export function ButtonGroup(props: ButtonGroupProps) {
  return <JoinedButtons {...props} />
}

/**
 * A joined action and its independently operable menu trigger. Both can be wrapped by a tooltip. The pointer over a
 * half that answers grows the whole, unless it is part of a larger group; without a trigger the action answers for
 * itself.
 */
export function SplitButton({
  children,
  trigger,
}: {
  children: React.ReactNode
  trigger?: React.ReactNode
}) {
  const halves = useSplitHalves()
  const nested = useContext(JoinedButtonGroup)
  const joined = React.Children.toArray([children, trigger]).length > 1
  const scale = usePressScale(false, joined && !nested && halves.grown)
  return (
    <halves.Provider value={halves.report}>
      <JoinedButtons scale={scale} style={{ flexShrink: 0 }}>
        {children}
        {trigger}
      </JoinedButtons>
    </halves.Provider>
  )
}
