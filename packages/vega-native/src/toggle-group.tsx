import { createContext, useRef, useState } from "react"
import { controlHeights, controlPadding } from "@jackkkonggg/vega-tokens"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
} from "@jackkkonggg/vega-ui/roving"
import type { ToggleSize, ToggleVariant } from "@jackkkonggg/vega-ui/toggle"
import {
  toggleGroupBehaviour,
  type ToggleGroupItemProps,
  type ToggleGroupProps,
} from "@jackkkonggg/vega-ui/toggle-group"
import { View, type ViewStyle } from "react-native"

import { Action } from "./action"
import { AnimatedContent } from "./animated-size"
import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useControllableState } from "./controllable"
import { controlHeight, joinedStyle } from "./controls"
import { useDirection } from "./direction"
import { focusControl } from "./focus"
import { Text, textRuns } from "./foundations"
import { keyboardProps, rovingTabStop } from "./keys"
import { useControlRadii } from "./radius"

type ToggleEntry = { value: string; disabled: boolean }
type ToggleGroupState = {
  value: readonly string[]
  press: (value: string) => void
  disabled: boolean
  stop: string | undefined
  setStop: (value: string) => void
  focusFrom: (key: string, value: string) => void
  keys: readonly string[]
  registry: Collection<ToggleEntry>["registry"]
  items: readonly ToggleEntry[]
  views: Map<string, View>
  vertical: boolean
  spacing: number
  variant: ToggleVariant
  size: ToggleSize
}
const ToggleGroupContext = createContext<ToggleGroupState | null>(null)

/** Toggles that share one value list. The arrows move focus without pressing, as the shared roving model says. */
export function ToggleGroup({
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  disabled = false,
  orientation = "horizontal",
  spacing = 2,
  variant = "default",
  size = "default",
  "aria-label": label,
  children,
  style,
  testID,
}: ToggleGroupProps & { style?: ViewStyle; testID?: string }) {
  const [pressed, setPressed] = useControllableState<readonly string[]>(
    value,
    defaultValue,
    onValueChange && ((next) => onValueChange([...next]))
  )
  const collection = useCollection<ToggleEntry>()
  const items = collection.items
  const views = useRef(new Map<string, View>()).current
  const [tabStop, setTabStop] = useState<string>()
  const roving = toggleGroupBehaviour.options(orientation, useDirection())
  // Focus can rest on a disabled item, as on web, so it keeps the tab stop once reached.
  const stop = items.some((item) => item.value === tabStop)
    ? tabStop
    : rovingStop(items, pressed[0])
  const vertical = orientation === "vertical"
  return (
    <ToggleGroupContext
      value={{
        value: pressed,
        press(item) {
          setTabStop(item)
          setPressed(
            pressed.includes(item)
              ? pressed.filter((v) => v !== item)
              : multiple
                ? items
                    .map((entry) => entry.value)
                    .filter((v) => v === item || pressed.includes(v))
                : [item]
          )
        },
        disabled,
        stop,
        setStop: setTabStop,
        focusFrom(key, from) {
          const target = rovingFocusForKey(items, from, key, roving)
          if (target === undefined) return
          setTabStop(target)
          focusControl(views.get(target) ?? null)
        },
        keys: [...rovingKeysFor(roving)],
        registry: collection.registry,
        items,
        views,
        vertical,
        spacing,
        variant,
        size,
      }}
    >
      <View
        accessibilityLabel={label}
        testID={testID}
        style={[
          {
            flexDirection: vertical ? "column" : "row",
            flexWrap: "wrap",
            gap: spacing * 4,
            alignItems: vertical ? "stretch" : "center",
            alignSelf: "center",
            maxWidth: "100%",
          },
          style,
        ]}
      >
        <CollectionScope collection={collection}>{children}</CollectionScope>
      </View>
    </ToggleGroupContext>
  )
}

const heights: Record<ToggleSize, number> = controlHeights
const paddings: Record<ToggleSize, number> = controlPadding
const fontSizes: Record<ToggleSize, number> = { sm: 12, default: 14, lg: 16 }

export function ToggleGroupItem({
  value,
  disabled = false,
  "aria-label": ariaLabel,
  children,
  style,
  testID,
}: ToggleGroupItemProps & { style?: ViewStyle; testID?: string }) {
  const group = useRequired(
    ToggleGroupContext,
    "ToggleGroupItem",
    "ToggleGroup"
  )
  const blocked = group.disabled || disabled
  useCollectionItem(group.registry, value, { value, disabled: blocked })
  const radii = useControlRadii()
  const checked = group.value.includes(value)
  const index = group.items.findIndex((item) => item.value === value)
  const joined = group.spacing === 0
  return (
    <Action
      ref={(node) => {
        if (node) group.views.set(value, node)
        else group.views.delete(value)
      }}
      testID={testID}
      accessibilityLabel={ariaLabel}
      accessibilityState={{ selected: checked }}
      disabled={blocked}
      focusableWhenDisabled
      focusable={!rovingTabStop || value === group.stop}
      active={checked}
      framed={group.variant === "outline"}
      onFocus={() => group.setStop(value)}
      {...keyboardProps([...group.keys], (key) => group.focusFrom(key, value))}
      focusOnPress
      onPress={() => group.press(value)}
      style={{
        minHeight: controlHeight(heights[group.size]),
        minWidth: controlHeight(heights[group.size]),
        paddingHorizontal: joined ? 8 : paddings[group.size],
        justifyContent: "center",
        borderRadius: radii.md,
        ...(joined && index >= 0
          ? joinedStyle(index, group.items.length, group.vertical)
          : {}),
        ...style,
      }}
    >
      <AnimatedContent gap={joined ? 4 : group.size === "sm" ? 6 : 8}>
        {textRuns(children, (run) => (
          <Text
            accessible={false}
            type="label"
            style={{ fontSize: fontSizes[group.size] }}
          >
            {run}
          </Text>
        ))}
      </AnimatedContent>
    </Action>
  )
}
