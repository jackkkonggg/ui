import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefCallback,
} from "react"
import { controlHeights, controlPadding } from "@jackkkonggg/vega-tokens"
import { radioGroupBehaviour } from "@jackkkonggg/vega-ui/radio-group"
import {
  rovingFocusForKey,
  rovingKeysFor,
  type RovingItem,
} from "@jackkkonggg/vega-ui/roving"
import {
  Animated,
  Platform,
  StyleSheet,
  type TextStyle,
  type View,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { AnimatedContent } from "./animated-size"
import { readingDirection } from "./direction"
import { focusControl } from "./focus"
import { Foreground, palette, Text, textRuns } from "./foundations"
import { keyboardProps } from "./keys"
import { motion, useMotionValue } from "./motion"

/**
 * The arrow keys of a set of radios that are each a Tab stop: they move the selection from the radio last focused, past
 * the disabled ones, and the radio that takes it takes the keyboard once it renders as selected.
 */
export function useRadioKeys(
  items: readonly RovingItem[],
  selected: string | undefined,
  select: (value: string) => void
) {
  const views = useRef(new Map<string, View>())
  const cursor = useRef<string | undefined>(undefined)
  const pendingFocus = useRef<string | undefined>(undefined)
  const roving = radioGroupBehaviour.options(undefined, readingDirection())
  const focus = (value: string) =>
    focusControl(views.current.get(value) ?? null)
  useLayoutEffect(() => {
    if (selected === undefined || pendingFocus.current !== selected) return
    const frame = requestAnimationFrame(() => {
      focus(selected)
      pendingFocus.current = undefined
    })
    return () => cancelAnimationFrame(frame)
  }, [selected])
  return {
    keys: keyboardProps(rovingKeysFor(roving), (key) => {
      const next = rovingFocusForKey(
        items,
        cursor.current ?? selected,
        key,
        roving
      )
      if (next === undefined) return
      if (next === selected) return focus(next)
      pendingFocus.current = next
      // If no render takes the request by the next frame (the owner kept its value), drop it.
      requestAnimationFrame(() => {
        if (pendingFocus.current === next) pendingFocus.current = undefined
      })
      select(next)
    }),
    /** The host props that make a card one of the set. */
    radio: (value: string) => ({
      ref: (node: View | null) => {
        if (node) views.current.set(value, node)
        else views.current.delete(value)
      },
      onFocus: () => {
        cursor.current = value
      },
    }),
  }
}

/** A choice drawn as a whole card: one of a set of radios, or on and off by itself. */
export function ChoiceCard({
  children,
  selected,
  radio,
  fit,
  style,
  labelStyle,
  ...props
}: {
  children: ReactNode
  selected: boolean
  radio: boolean
  /** As wide as its words, on one line. Otherwise it fills its cell. */
  fit: boolean
  disabled: boolean
  "aria-label": string
  testID?: string
  style?: ViewStyle
  labelStyle: TextStyle
  onFocus?: () => void
  ref?: RefCallback<View>
  onPress: () => void
}) {
  const label = textRuns(children, (text) => (
    <Text
      accessible={false}
      type="label"
      numberOfLines={fit ? 1 : undefined}
      style={[styles.label, labelStyle]}
    >
      {text}
    </Text>
  ))
  const [hovered, setHovered] = useState(false)
  const chosen = useMotionValue(Number(selected), motion.snap)
  return (
    <Action
      {...props}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole={radio ? "radio" : "button"}
      accessibilityState={radio ? { checked: selected } : { selected }}
      card
      style={{
        ...styles.card,
        ...(fit ? styles.fit : styles.fill),
        ...style,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.plate,
          { backgroundColor: palette.primary, opacity: chosen },
        ]}
      />
      <Foreground
        value={
          selected
            ? palette["primary-foreground"]
            : palette.foreground + (hovered && !props.disabled ? "" : "cc")
        }
      >
        {fit ? <AnimatedContent gap={8}>{label}</AnimatedContent> : label}
      </Foreground>
    </Action>
  )
}

const styles = StyleSheet.create({
  label: { textAlign: "center", flexShrink: 1 },
  card: {
    minHeight:
      Platform.OS === "ios" ? controlHeights.lg : controlHeights.default,
    paddingVertical: 0,
    justifyContent: "center",
  },
  fit: { paddingHorizontal: controlPadding.default, alignSelf: "flex-start" },
  fill: { paddingHorizontal: 8 },
  plate: { position: "absolute", top: -1, right: -1, bottom: -1, left: -1 },
})
