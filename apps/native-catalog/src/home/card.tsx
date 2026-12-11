import React from "react"
import { Action, Panel, Text, usePalette } from "@jackkkonggg/vega-native"
import { StyleSheet, View, type ViewProps } from "react-native"

import { Glyph } from "../galleries/glyph"

export const layout = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  flexible: { flex: 1, minWidth: 0 },
  item: { paddingHorizontal: 17, paddingVertical: 15, borderRadius: 6, gap: 4 },
  fillButton: { alignSelf: "stretch", justifyContent: "center" },
})

export function Card({ style, ...props }: ViewProps) {
  return (
    <Panel
      {...props}
      style={[{ width: "100%", padding: 23, gap: 24 }, style]}
    />
  )
}

export function CardHeading({
  title,
  description,
  centered,
  action,
}: {
  title: string
  description?: string
  centered?: boolean
  action?: React.ReactNode
}) {
  const p = usePalette()
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        alignSelf: "stretch",
        gap: 4,
      }}
    >
      <View style={[layout.flexible, { gap: 4 }]}>
        <Text
          accessibilityRole="header"
          type="card-title"
          style={{
            fontSize: 16,
            lineHeight: 24,
            letterSpacing: -0.4,
            textAlign: centered ? "center" : "left",
          }}
        >
          {title}
        </Text>
        {!!description && (
          <Text
            type="body-sm"
            style={{
              fontSize: 14,
              lineHeight: 20,
              color: p["muted-foreground"],
              textAlign: centered ? "center" : "left",
              ...(centered && { alignSelf: "center", maxWidth: 246 }),
            }}
          >
            {description}
          </Text>
        )}
      </View>
      {action}
    </View>
  )
}

export function IconAction({
  name,
  label,
  onPress,
  disabled,
  size = 32,
  muted,
}: {
  name: string
  label: string
  onPress: () => void
  disabled?: boolean
  size?: number
  muted?: boolean
}) {
  const p = usePalette()
  return (
    <Action
      framed={!muted}
      disabled={disabled}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: size,
        minHeight: size,
        ...(muted && { backgroundColor: p.muted }),
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 0,
        paddingVertical: 0,
      }}
    >
      <Glyph name={name} size={16} />
    </Action>
  )
}

export function Caption({ children }: { children: string }) {
  const p = usePalette()
  return (
    <Text
      type="body-sm"
      style={{ color: p["muted-foreground"], lineHeight: 20 }}
    >
      {children}
    </Text>
  )
}

export function Notice({ children }: { children: string }) {
  return children ? (
    <Text type="caption" accessibilityLiveRegion="polite">
      {children}
    </Text>
  ) : null
}

export function Bars({
  labels,
  values,
  colors,
  height,
  label,
  testID,
}: {
  labels?: readonly string[]
  values: readonly number[]
  colors: readonly string[]
  height: number
  label: string
  testID?: string
}) {
  const p = usePalette()
  const largest = Math.max(...values)
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      testID={testID}
      style={{
        height,
        flexDirection: "row",
        alignItems: "flex-end",
        gap: labels ? (height > 150 ? 12 : 8) : 4,
      }}
    >
      {values.map((value, i) => (
        <View
          key={labels?.[i] ?? i}
          style={{
            flex: 1,
            alignItems: "stretch",
            gap: labels ? 8 : 0,
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: colors[i % colors.length],
              height: Math.min(
                height - (labels ? 24 : 0),
                (height * value) / largest
              ),
              borderRadius: height > 150 ? 6 : 2,
            }}
          />
          {!!labels && (
            <Text
              accessible={false}
              type="caption"
              style={{
                fontSize: 12,
                lineHeight: 16,
                textAlign: "center",
                color: p["muted-foreground"],
              }}
            >
              {labels[i]}
            </Text>
          )}
        </View>
      ))}
    </View>
  )
}
