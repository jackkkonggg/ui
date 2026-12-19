import React from "react"
import type {
  EmptyContentProps,
  EmptyDescriptionProps,
  EmptyHeaderProps,
  EmptyMediaProps,
  EmptyProps,
  EmptyTitleProps,
} from "@jackkkonggg/vega-ui/empty"
import { View, type ViewStyle } from "react-native"

import { Foreground, Text, usePalette } from "./foundations"
import { useControlRadii } from "./radius"

export function Empty({ children, style }: EmptyProps & { style?: ViewStyle }) {
  return (
    <View
      style={{
        alignItems: "center",
        paddingHorizontal: 24,
        gap: 16,
        paddingVertical: 28,
        ...style,
      }}
    >
      {children}
    </View>
  )
}
export function EmptyHeader({ children }: EmptyHeaderProps) {
  return (
    <View style={{ alignItems: "center", gap: 8, maxWidth: 384 }}>
      {children}
    </View>
  )
}
export function EmptyMedia({ variant = "default", children }: EmptyMediaProps) {
  const radii = useControlRadii()
  const p = usePalette()
  return (
    <View
      style={{
        marginBottom: 8,
        alignItems: "center",
        justifyContent: "center",
        ...(variant === "icon" && {
          width: 40,
          height: 40,
          borderRadius: radii.lg,
          backgroundColor: p.muted,
        }),
      }}
    >
      <Foreground color={p.foreground} iconSize={variant === "icon" ? 24 : 16}>
        {children}
      </Foreground>
    </View>
  )
}
export function EmptyTitle({ children }: EmptyTitleProps) {
  return (
    <Text
      type="label"
      style={{
        fontSize: 18,
        lineHeight: 28,
        letterSpacing: -0.45,
        textAlign: "center",
      }}
    >
      {children}
    </Text>
  )
}
export function EmptyDescription({ children }: EmptyDescriptionProps) {
  const p = usePalette()
  return (
    <Foreground color={p["muted-foreground"]}>
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          type="body-sm"
          style={{ maxWidth: 384, lineHeight: 22.75, textAlign: "center" }}
        >
          {children}
        </Text>
      ) : (
        <View style={{ alignItems: "center", gap: 4 }}>{children}</View>
      )}
    </Foreground>
  )
}
export function EmptyContent({ children }: EmptyContentProps) {
  return (
    <View
      style={{ alignItems: "center", gap: 8, width: "100%", maxWidth: 384 }}
    >
      {children}
    </View>
  )
}
