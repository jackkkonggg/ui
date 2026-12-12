import React, { useRef, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native"

import { Button } from "./controls"
import {
  focusControl,
  invalidBorder,
  invalidOutline,
  macCursor,
  macFocusOutline,
  macKeys,
  vegaFocusProps,
} from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { ChoiceMark, DisclosureCaret } from "./motion-parts"
import { useOptionListViewport } from "./option-list-viewport"
import { Overlay } from "./overlay"

export interface SelectOption<Value extends string = string> {
  value: Value
  label: string
  group?: string
  disabled?: boolean
}
export interface SelectProps<Value extends string> {
  label: string
  value: Value
  options: readonly SelectOption<Value>[]
  onValueChange: (value: Value) => void
  disabled?: boolean
  hideLabel?: boolean
  displayValue?: (option: SelectOption<Value>) => string
  triggerStyle?: ViewStyle
  menuWidth?: number
  compact?: boolean
  alignItemWithTrigger?: boolean
  invalid?: boolean
  groupLabel?: string
  placeholder?: string
  testID?: string
}

export function Select<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  disabled = false,
  invalid = false,
  alignItemWithTrigger = false,
  displayValue,
  triggerStyle,
  menuWidth,
  hideLabel = false,
  groupLabel,
  compact = false,
  placeholder = "Choose an option",
  testID,
}: SelectProps<Value>) {
  const palette = usePalette()
  const [open, setOpen] = useState(false)
  const [triggerHeight, setTriggerHeight] = useState(0),
    [itemCenter, setItemCenter] = useState(0)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const trigger = useRef<View>(null)
  const selected = options.find((option) => option.value === value)
  const inactive = disabled || options.every((option) => option.disabled)
  return (
    <View style={[styles.field, compact && { flexShrink: 1 }]}>
      {!hideLabel && (
        <Text
          type="label"
          style={{ color: invalid ? palette.destructive : palette.foreground }}
        >
          {label}
        </Text>
      )}
      <Pressable
        hitSlop={Platform.OS === "ios" ? 3 : undefined}
        {...vegaFocusProps}
        ref={trigger}
        onLayout={(e) => setTriggerHeight(e.nativeEvent.layout.height)}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        accessibilityState={{ expanded: open, disabled: inactive }}
        disabled={inactive}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPress={() => setOpen(true)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...macKeys(["ArrowDown", "ArrowUp"], () => {
          if (!inactive) setOpen(true)
        })}
        style={({ pressed }) => [
          styles.trigger,
          macCursor(inactive ? "default" : "pointer"),
          compact && {
            minHeight: Platform.OS === "macos" ? 26 : 38,
            paddingVertical: 1,
            paddingHorizontal: 6,
            gap: 2,
          },
          {
            backgroundColor:
              (pressed || hovered) && !inactive
                ? palette.accent
                : palette === colors.dark
                  ? palette.foreground + "12"
                  : "transparent",
            opacity: inactive ? 0.45 : 1,
            borderColor: invalid
              ? invalidBorder(palette)
              : focused || open
                ? palette.ring
                : palette.input,
          },
          triggerStyle,
          invalid
            ? invalidOutline(palette)
            : macFocusOutline(focused && !inactive, palette.ring),
        ]}
      >
        <Text
          accessible={false}
          numberOfLines={compact ? 1 : undefined}
          type="body-sm"
          style={[
            styles.grow,
            !selected && { color: palette["muted-foreground"] },
          ]}
        >
          {selected
            ? (displayValue?.(selected) ?? selected.label)
            : placeholder}
        </Text>
        <DisclosureCaret open={open}>
          <Icon
            name="caret-down"
            color={palette["muted-foreground"]}
            size={16}
          />
        </DisclosureCaret>
      </Pressable>
      {open && !inactive && (
        <Overlay
          anchor={trigger}
          optionList
          alignedOption={alignItemWithTrigger}
          anchorOffsetY={
            alignItemWithTrigger && itemCenter
              ? triggerHeight / 2 - itemCenter
              : undefined
          }
          preferredWidth={menuWidth ?? (compact ? 110 : undefined)}
          returnFocus={trigger}
          onDismiss={() => setOpen(false)}
        >
          <Options
            label={label}
            groupLabel={groupLabel}
            onSelectedCenter={alignItemWithTrigger ? setItemCenter : undefined}
            value={value}
            options={options}
            testID={testID}
            onDismiss={() => setOpen(false)}
            onValueChange={(next) => {
              setOpen(false)
              if (next !== value) onValueChange(next)
            }}
          />
        </Overlay>
      )}
    </View>
  )
}

function Options<Value extends string>({
  label,
  value,
  options,
  onValueChange,
  onDismiss,
  onSelectedCenter,
  groupLabel,
  testID,
}: SelectProps<Value> & {
  onDismiss: () => void
  onSelectedCenter?: (position: number) => void
}) {
  const palette = usePalette()
  const enabled = options.flatMap((o, i) => (o.disabled ? [] : [i]))
  const chosen = options.findIndex((o) => o.value === value && !o.disabled)
  const first = chosen >= 0 ? chosen : (enabled[0] ?? 0)
  const [active, setActive] = useState(first)
  const [hovered, setHovered] = useState<number | null>(null)
  const viewport = useOptionListViewport<number>()
  const initialFocus = useRef(false)
  const move = (index: number) => {
    setActive(index)
    viewport.reveal(index)
    focusControl(viewport.nodeFor(index))
  }
  const start = () => {
    if (initialFocus.current || !viewport.isMeasured(first)) return
    initialFocus.current = true
    move(first)
  }
  const keys = macKeys(
    ["ArrowDown", "ArrowUp", "Home", "End", "Escape", "Tab"],
    (key) => {
      if (key === "Escape" || key === "Tab") return onDismiss()
      if (!enabled.length) return
      if (key === "Home") return move(enabled[0])
      if (key === "End") return move(enabled[enabled.length - 1])
      move(
        enabled[
          (enabled.indexOf(active) +
            (key === "ArrowDown" ? 1 : -1) +
            enabled.length) %
            enabled.length
        ]
      )
    }
  )
  return (
    <View style={styles.options} {...keys}>
      {Platform.OS !== "macos" && (
        <Text type="heading" accessibilityRole="header" style={styles.title}>
          {label}
        </Text>
      )}
      <ScrollView
        {...viewport.scrollProps(start)}
        keyboardShouldPersistTaps="handled"
        style={styles.list}
      >
        {groupLabel && (
          <Text
            type="caption"
            style={{
              paddingHorizontal: 8,
              paddingVertical: 6,
              color: palette["muted-foreground"],
            }}
          >
            {groupLabel}
          </Text>
        )}
        {options.map((option, index) => (
          <React.Fragment key={option.value}>
            {option.group && option.group !== options[index - 1]?.group && (
              <Text
                type="caption"
                style={{
                  color: palette["muted-foreground"],
                  paddingHorizontal: 8,
                  paddingVertical: 6,
                  borderTopWidth: index ? 1 : 0,
                  borderColor: palette.border,
                }}
              >
                {option.group}
              </Text>
            )}
            <Pressable
              disabled={option.disabled}
              {...vegaFocusProps}
              key={option.value}
              {...viewport.rowProps(index, (center) => {
                if (index === first) onSelectedCenter?.(5 + center)
                start()
              })}
              testID={testID && testID + "-option-" + option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{
                disabled: !!option.disabled,
                checked: value === option.value,
                selected: value === option.value,
              }}
              onHoverIn={() => setHovered(index)}
              onHoverOut={() =>
                setHovered((current) => (current === index ? null : current))
              }
              onFocus={() => {
                setActive(index)
                viewport.reveal(index)
              }}
              onPress={() => onValueChange(option.value)}
              style={({ pressed }) => [
                styles.option,
                macCursor(option.disabled ? "default" : "pointer"),
                {
                  opacity: option.disabled ? 0.5 : 1,
                  backgroundColor:
                    !option.disabled &&
                    (pressed ||
                      hovered === index ||
                      (Platform.OS === "macos" && active === index))
                      ? palette.accent
                      : palette.popover,
                },
              ]}
            >
              <Text type="body-sm" accessible={false} style={styles.grow}>
                {option.label}
              </Text>
              <ChoiceMark selected={option.value === value}>
                <Icon name="check" size={16} />
              </ChoiceMark>
            </Pressable>
          </React.Fragment>
        ))}
      </ScrollView>
      {Platform.OS !== "macos" && (
        <Button
          variant="outline"
          onPress={onDismiss}
          testID={testID && testID + "-cancel"}
        >
          Cancel
        </Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  grow: { flexShrink: 1, flexGrow: 1 },
  field: { gap: 6 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 7,
    minHeight: 38,
    borderWidth: 1,
    borderRadius: radii.md,
  },
  options: { padding: 4, gap: 4, flexShrink: 1 },
  list: { flexGrow: 0, flexShrink: 1 },
  title: { padding: 12 },
  option: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    minHeight: Platform.OS === "macos" ? 32 : 44,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: "transparent",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
})
