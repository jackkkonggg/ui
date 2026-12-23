import React, { useCallback, useRef, useState } from "react"
import {
  Platform,
  StyleSheet,
  View,
  type PressableProps,
  type ViewStyle,
} from "react-native"

import {
  focusControl,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { useFocusStop } from "./focus-scope"
import { Text, usePalette } from "./foundations"
import { pressFocuses } from "./keys"
import {
  AnimatedPressable,
  motion,
  useMotionValue,
  usePressFeedback,
  usePressScale,
} from "./motion"
import { keyboardInput, recordPress } from "./motion-input"
import { useControlRadii } from "./radius"

type ActionProps = Omit<PressableProps, "children" | "style"> & {
  children: React.ReactNode
  ref?: React.Ref<View>
  active?: boolean
  pressFeedback?: boolean
  highlightDuration?: number
  /** A disabled action that can still take keyboard focus, like a disabled tab: it never fires `onPress`. */
  focusableWhenDisabled?: boolean
  /** On macOS, a press also focuses the action, as a click does on web, so the keyboard can carry on from it. */
  focusOnPress?: boolean
  onFocusVisibleChange?: (visible: boolean) => void
  framed?: boolean
  restingBackgroundColor?: string
  /** The fill while hovered, pressed or active. */
  hotBackgroundColor?: string
  /** A framed action's border while hovered, pressed or active; it stays as it was without one. */
  hotBorderColor?: string
  style?: ViewStyle
}
export function Action({
  children,
  ref,
  active = false,
  framed,
  pressFeedback = false,
  highlightDuration = motion.snap,
  restingBackgroundColor = "transparent",
  hotBackgroundColor,
  hotBorderColor,
  style,
  onFocus,
  onBlur,
  disabled,
  focusableWhenDisabled = false,
  focusOnPress = false,
  onFocusVisibleChange,
  onPress,
  ...props
}: ActionProps) {
  const palette = usePalette()
  const radii = useControlRadii()
  const [focus, setFocus] = useState(false)
  // A click can hand over the keyboard too, at once or a frame later. Any other way here is the keyboard's own.
  const clicked = useRef(false)
  function showFocus(visible: boolean) {
    setFocus(visible)
    onFocusVisibleChange?.(visible)
  }
  const { hovered, pressed, handlers } = usePressFeedback(props)
  const tint = useMotionValue(
    Number(!disabled && (hovered || pressed || active)),
    highlightDuration
  )
  const scale = usePressScale(
    pressFeedback && !disabled && pressed,
    pressFeedback && !disabled && hovered,
    props.accessibilityState
  )
  const focusTint = useMotionValue(Number(focus), highlightDuration)
  const own = useRef<View | null>(null)
  const focusRef = useFocusStop(ref, !!disabled && !focusableWhenDisabled)
  const setRef = useCallback(
    (node: View | null) => {
      own.current = node
      return focusRef(node)
    },
    [focusRef]
  )
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      {...vegaFocusProps}
      ref={setRef}
      disabled={disabled && !focusableWhenDisabled}
      onPress={
        disabled
          ? undefined
          : (event) => {
              clicked.current = !recordPress(event)
              if (focusOnPress && pressFocuses) {
                showFocus(keyboardInput())
                focusControl(own.current)
              }
              onPress?.(event)
            }
      }
      accessibilityState={{ ...props.accessibilityState, disabled: !!disabled }}
      onFocus={(e) => {
        // As `:focus-visible`: focus from a click draws no ring.
        showFocus(!clicked.current)
        onFocus?.(e)
      }}
      onBlur={(e) => {
        clicked.current = false
        showFocus(false)
        onBlur?.(e)
      }}
      {...handlers}
      onHoverOut={(e) => {
        clicked.current = false
        handlers.onHoverOut?.(e)
      }}
      style={[
        styles.action,
        { borderRadius: radii.sm },
        macCursor(disabled ? "default" : "pointer"),
        {
          backgroundColor: tint.interpolate({
            inputRange: [0, 1],
            outputRange: [
              restingBackgroundColor,
              hotBackgroundColor ?? palette.accent,
            ],
          }),
          borderColor: (hotBorderColor && !focus
            ? tint
            : focusTint
          ).interpolate({
            inputRange: [0, 1],
            outputRange: [
              framed ? palette.input : "transparent",
              (!focus && hotBorderColor) || palette.ring,
            ],
          }),
          ...(pressFeedback ? { transform: [{ scale }] } : {}),
          opacity: disabled ? 0.5 : 1,
        },
        macFocusOutline(
          focus && (!disabled || focusableWhenDisabled),
          palette.ring
        ),
        style,
      ]}
    >
      {typeof children === "string" ? (
        <Text accessible={false} type="label">
          {children}
        </Text>
      ) : (
        children
      )}
    </AnimatedPressable>
  )
}
const styles = StyleSheet.create({
  action: {
    minHeight: Platform.OS === "macos" ? 32 : 48,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 8,
  },
})
