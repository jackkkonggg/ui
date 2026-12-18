import { createContext, useLayoutEffect, useRef } from "react"
import { colors } from "@jackkkonggg/vega-tokens"
import type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@jackkkonggg/vega-ui/radio-group"
import { radioGroupBehaviour } from "@jackkkonggg/vega-ui/radio-group"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
} from "@jackkkonggg/vega-ui/roving"
import { Animated, Platform, View, type ViewStyle } from "react-native"

import { Action } from "./action"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { useDirection } from "./direction"
import { useChoiceField } from "./field"
import { focusControl, invalidBorder, invalidOutline } from "./focus"
import { usePalette } from "./foundations"
import { keyboardProps, rovingTabStop } from "./keys"
import { motion, useMotionValue } from "./motion"
import { ChoiceMark } from "./motion-parts"

type RadioEntry = { value: string; disabled: boolean }
type RadioGroupState = {
  value: string | null
  select: (value: string) => void
  disabled: boolean
  stop: string | undefined
  registry: Collection<RadioEntry>["registry"]
  views: Map<string, View>
}
const RadioGroupContext = createContext<RadioGroupState | null>(null)

/**
 * Radios that share one value. Each `RadioGroupItem` is only the radio; its label composes around it in a `Field`, as
 * on web. The arrows follow the shared roving model: all four move, wrap, and skip disabled radios.
 */
export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  "aria-label": label,
  children,
  style,
  testID,
}: RadioGroupProps & { style?: ViewStyle; testID?: string }) {
  const [selected, select] = useControllableState<string | null>(
    value,
    defaultValue ?? null,
    onValueChange
  )
  const collection = useCollection<RadioEntry>()
  const views = useRef(new Map<string, View>()).current
  const pendingFocus = useRef<string | null>(null)
  const roving = radioGroupBehaviour.options(undefined, useDirection())
  const stop = rovingStop(collection.items, selected ?? undefined)
  // Arrow keys move the selection; the radio that takes it takes focus once it renders as the tab stop.
  useLayoutEffect(() => {
    if (pendingFocus.current !== selected) return
    const frame = requestAnimationFrame(() => {
      focusControl((selected && views.get(selected)) || null)
      pendingFocus.current = null
    })
    return () => cancelAnimationFrame(frame)
  }, [selected, views])
  const keys = keyboardProps([...rovingKeysFor(roving)], (key) => {
    const next = rovingFocusForKey(
      collection.items,
      selected ?? undefined,
      key,
      roving
    )
    if (next === undefined || next === selected) return
    pendingFocus.current = next
    // If no render takes the request by the next frame (a controlled parent kept its value), drop it.
    requestAnimationFrame(() => {
      if (pendingFocus.current === next) pendingFocus.current = null
    })
    select(next)
  })
  return (
    <RadioGroupContext
      value={{
        value: selected,
        select,
        disabled,
        stop,
        registry: collection.registry,
        views,
      }}
    >
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        testID={testID}
        style={[{ gap: 12 }, style]}
        {...keys}
      >
        <CollectionScope collection={collection}>{children}</CollectionScope>
      </View>
    </RadioGroupContext>
  )
}

export function RadioGroupItem({
  value,
  disabled = false,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid = false,
  testID,
}: RadioGroupItemProps & { testID?: string }) {
  const group = useRequired(RadioGroupContext, "RadioGroupItem", "RadioGroup")
  const blocked = group.disabled || disabled
  useCollectionItem(group.registry, value, { value, disabled: blocked })
  const checked = group.value === value
  const field = useChoiceField(
    id,
    {
      disabled: blocked,
      checked,
      activate: () => group.select(value),
    },
    ariaInvalid
  )
  const { focused, invalid, setFocus } = field
  return (
    <Action
      ref={(node) => {
        if (node) group.views.set(value, node)
        else group.views.delete(value)
      }}
      testID={testID}
      hitSlop={Platform.OS === "ios" ? 6 : undefined}
      accessibilityRole="radio"
      accessibilityLabel={ariaLabel ?? field.label}
      accessibilityHint={field.hint}
      accessibilityState={{ checked }}
      focusable={!rovingTabStop || value === group.stop}
      disabled={blocked}
      onFocusVisibleChange={setFocus}
      focusOnPress
      onPress={() => group.select(value)}
      style={{
        alignSelf: "flex-start",
        minHeight: 16,
        borderWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
        borderRadius: 8,
        backgroundColor: "transparent",
        ...(field.hideOutline && {
          outlineWidth: 0,
        }),
      }}
    >
      <RadioIndicator focused={focused} checked={checked} invalid={invalid} />
    </Action>
  )
}

export function RadioIndicator({
  focused = false,
  checked,
  invalid = false,
}: {
  checked: boolean
  focused?: boolean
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
        borderColor:
          focused && !invalid
            ? p.ring
            : tint.interpolate({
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
