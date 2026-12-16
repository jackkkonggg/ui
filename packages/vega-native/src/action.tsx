import React, { useCallback, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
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
  useReducedMotion,
} from "./motion"

type ActionProps = Omit<PressableProps, "children" | "style"> & {
  children: React.ReactNode
  ref?: React.Ref<View>
  active?: boolean
  pressFeedback?: boolean
  /** A disabled action that can still take keyboard focus, like a disabled tab: it never fires `onPress`. */
  focusableWhenDisabled?: boolean
  /** On macOS, a press also focuses the action, as a click does on web, so the keyboard can carry on from it. */
  focusOnPress?: boolean
  framed?: boolean
  restingBackgroundColor?: string
  style?: ViewStyle
}
export function Action({
  children,
  ref,
  active,
  framed,
  pressFeedback = false,
  restingBackgroundColor = "transparent",
  style,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  disabled,
  focusableWhenDisabled = false,
  focusOnPress = false,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: ActionProps) {
  const palette = usePalette()
  const [focus, setFocus] = useState(false)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const tint = useMotionValue(
    Number(!disabled && (hover || pressed || active)),
    motion.snap
  )
  const reduced = useReducedMotion()
  const shrink = pressFeedback && !disabled && !reduced && pressed
  const scale = useMotionValue(
    shrink ? 0.98 : 1,
    shrink ? motion.press : motion.release,
    motion.spring
  )
  const focusTint = useMotionValue(Number(focus), motion.snap)
  const own = useRef<View | null>(null)
  const focusRef = useFocusStop(ref, !!disabled && !focusableWhenDisabled)
  const setRef = useCallback(
    (node: View | null) => {
      own.current = node
      focusRef(node)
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
              if (focusOnPress && pressFocuses) focusControl(own.current)
              onPress?.(event)
            }
      }
      accessibilityState={{ ...props.accessibilityState, disabled: !!disabled }}
      onFocus={(e) => {
        setFocus(true)
        onFocus?.(e)
      }}
      onBlur={(e) => {
        setFocus(false)
        onBlur?.(e)
      }}
      onHoverIn={(e) => {
        setHover(true)
        onHoverIn?.(e)
      }}
      onHoverOut={(e) => {
        setHover(false)
        onHoverOut?.(e)
      }}
      onPressIn={(e) => {
        setPressed(true)
        onPressIn?.(e)
      }}
      onPressOut={(e) => {
        setPressed(false)
        onPressOut?.(e)
      }}
      style={[
        styles.action,
        macCursor(disabled ? "default" : "pointer"),
        {
          backgroundColor: tint.interpolate({
            inputRange: [0, 1],
            outputRange: [restingBackgroundColor, palette.accent],
          }),
          borderColor: focusTint.interpolate({
            inputRange: [0, 1],
            outputRange: [framed ? palette.input : "transparent", palette.ring],
          }),
          ...(pressFeedback ? { transform: [{ scale }] } : {}),
          opacity: disabled ? 0.45 : 1,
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
    minHeight: Platform.OS === "macos" ? 34 : 44,
    borderWidth: 1,
    borderRadius: radii.sm,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 8,
  },
})
