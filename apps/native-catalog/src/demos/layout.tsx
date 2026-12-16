import React from "react"
import { Text, useForeground, usePalette } from "@jackkkonggg/vega-native"
import { View, type ViewStyle } from "react-native"
import Svg, { Path } from "react-native-svg"

import glyphs from "./glyphs.json"

export function DemoFrame({
  width,
  gap = 0,
  children,
}: {
  width: number
  gap?: number
  children: React.ReactNode
}) {
  return (
    <View style={{ width: "100%", maxWidth: width, gap, alignSelf: "center" }}>
      {children}
    </View>
  )
}
export function DemoRow({
  gap = 8,
  style,
  children,
}: {
  gap?: number
  style?: ViewStyle
  children: React.ReactNode
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap,
        ...style,
      }}
    >
      {children}
    </View>
  )
}
export function Hint({ children }: { children: React.ReactNode }) {
  const p = usePalette()
  return (
    <Text
      type="body-sm"
      style={{ lineHeight: 20, color: p["muted-foreground"] }}
    >
      {children}
    </Text>
  )
}
export function DemoIcon({
  name,
  size,
  color,
  muted,
}: {
  name: keyof typeof glyphs
  size?: number
  color?: string
  muted?: boolean
}) {
  const p = usePalette()
  const foreground = useForeground()
  const side = size ?? foreground?.iconSize ?? 16
  return (
    <Svg accessible={false} width={side} height={side} viewBox="0 0 256 256">
      {glyphs[name].map((d, i) => (
        <Path
          key={i}
          d={d}
          fill={
            color ??
            (muted
              ? p["muted-foreground"]
              : (foreground?.color ?? p.foreground))
          }
        />
      ))}
    </Svg>
  )
}
