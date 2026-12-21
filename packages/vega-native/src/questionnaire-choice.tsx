import React from "react"
import { colors } from "@jackkkonggg/vega-tokens"
import { Animated, Easing, View } from "react-native"

import { Action } from "./action"
import { Icon, Text, textHeightRounding, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"
import { ChoiceMark } from "./motion-parts"
import { useControlRadii } from "./radius"

const choiceLineHeight = 19.25
const indicatorSize = 16

export function QuestionnaireChoice({
  label,
  description,
  checked,
  multiple = false,
  shortcut,
  invalid = false,
  onPress,
}: {
  label: string
  description?: string
  checked: boolean
  multiple?: boolean
  shortcut?: string
  invalid?: boolean
  onPress: () => void
}) {
  const radii = useControlRadii()
  const p = usePalette()
  // Preserve the two CSS line boxes when Fabric rounds each label up.
  const rounding = textHeightRounding(choiceLineHeight)
  const dark = p === colors.dark
  const selection = useMotionValue(Number(checked), motion.snap, Easing.linear)
  return (
    <Action
      framed
      accessibilityRole={multiple ? "checkbox" : "radio"}
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked }}
      restingBackgroundColor={dark ? "#ffffff07" : "transparent"}
      onPress={onPress}
      style={{
        alignItems: "flex-start",
        minHeight: 44,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12,
        borderRadius: radii.md,
        ...(invalid ? { borderColor: p.destructive } : {}),
      }}
    >
      <Animated.View
        pointerEvents="none"
        accessible={false}
        style={{
          position: "absolute",
          top: -1,
          left: -1,
          right: -1,
          bottom: -1,
          borderRadius: radii.md,
          borderWidth: 1,
          backgroundColor: p.muted,
          borderColor: invalid ? p.destructive : p.primary + "66",
          opacity: selection,
        }}
      />
      <Animated.View
        style={{
          width: indicatorSize,
          marginTop: (choiceLineHeight - indicatorSize) / 2,
          height: indicatorSize,
          borderRadius: multiple ? radii.sm : 8,
          borderWidth: 1,
          borderColor: selection.interpolate({
            inputRange: [0, 1],
            outputRange: [p.input, p.primary],
          }),
          backgroundColor: selection.interpolate({
            inputRange: [0, 1],
            outputRange: [
              dark ? p.foreground + "12" : "transparent",
              p.primary,
            ],
          }),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ChoiceMark selected={checked}>
          {multiple ? (
            <Icon name="check" color={p["primary-foreground"]} size={12} />
          ) : (
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: p["primary-foreground"],
              }}
            />
          )}
        </ChoiceMark>
      </Animated.View>
      <View style={{ flex: 1, gap: 4 - rounding * 2 }}>
        <Text
          accessible={false}
          type="label"
          style={{ lineHeight: choiceLineHeight }}
        >
          {label}
        </Text>
        {!!description && (
          <Text
            accessible={false}
            type="body-sm"
            style={{
              color: p["muted-foreground"],
              lineHeight: choiceLineHeight,
            }}
          >
            {description}
          </Text>
        )}
      </View>
      {!!shortcut && (
        <View
          style={{
            width: 20,
            marginTop: 2,
            height: 20,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: p.input,
            borderRadius: radii.sm,
            backgroundColor: p.background,
          }}
        >
          <Text
            accessible={false}
            type="metadata"
            style={{
              fontSize: 10,
              lineHeight: 14,
              color: p["muted-foreground"],
            }}
          >
            {shortcut}
          </Text>
        </View>
      )}
    </Action>
  )
}
