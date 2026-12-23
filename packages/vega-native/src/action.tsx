import React, { useCallback, useRef, useState } from "react"
import {
  Platform,
  StyleSheet,
  type PressableProps,
  type View,
  type ViewStyle,
} from "react-native"

import {
  focusControl,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { palette } from "./foundations"
import { pressFocuses } from "./keys"
import {
  AnimatedPressable,
  motion,
  useMotionValue,
  usePressFeedback,
  usePressScale,
} from "./motion"
import { keyboardInput, recordPress } from "./motion-input"

type ActionProps = Omit<PressableProps, "children" | "style"> & {
  children: React.ReactNode
  ref?: React.RefCallback<View>
  /**
   * A card: framed, lit and moving under the pointer. On macOS a press also focuses it, as a click does on web, so the
   * keyboard can carry on from it.
   */
  card?: boolean
  onFocusVisibleChange?: (visible: boolean) => void
  style?: ViewStyle
}
export function Action({
  children,
  ref,
  card = false,
  style,
  onFocus,
  onBlur,
  disabled,
  onFocusVisibleChange,
  onPress,
  ...props
}: ActionProps) {
  const [focus, setFocus] = useState(false)
  // A click can hand over the keyboard too, at once or a frame later. Any other way here is the keyboard's own.
  const clicked = useRef(false)
  function showFocus(visible: boolean) {
    setFocus(visible)
    onFocusVisibleChange?.(visible)
  }
  const { hovered, pressed, handlers } = usePressFeedback(props)
  const tint = useMotionValue(
    Number(!disabled && (hovered || pressed)),
    motion.snap
  )
  const scale = usePressScale(
    card && !disabled && pressed,
    card && !disabled && hovered
  )
  const focusTint = useMotionValue(Number(focus), motion.snap)
  const own = useRef<View | null>(null)
  const attach = useCallback(
    (node: View | null) => {
      own.current = node
      ref?.(node)
    },
    [ref]
  )
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      {...vegaFocusProps}
      ref={attach}
      disabled={disabled}
      onPress={
        disabled
          ? undefined
          : (event) => {
              clicked.current = !recordPress(event)
              if (card && pressFocuses) {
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
        macCursor(disabled ? "default" : "pointer"),
        card && {
          borderWidth: 1,
          backgroundColor: tint.interpolate({
            inputRange: [0, 1],
            outputRange: ["transparent", palette.accent],
          }),
          borderColor: (focus ? focusTint : tint).interpolate({
            inputRange: [0, 1],
            outputRange: [palette.input, palette.ring],
          }),
          transform: [{ scale }],
        },
        { opacity: disabled ? 0.5 : 1 },
        macFocusOutline(focus && !disabled),
        style,
      ]}
    >
      {children}
    </AnimatedPressable>
  )
}
const styles = StyleSheet.create({
  action: {
    minHeight: Platform.OS === "macos" ? 32 : 48,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 8,
  },
})
