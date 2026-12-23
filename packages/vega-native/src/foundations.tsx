import React, {
  createContext,
  Fragment,
  useContext,
  type ReactNode,
} from "react"
import {
  colors,
  fontFamilies,
  textStyle,
  type TypeRole,
} from "@jackkkonggg/vega-tokens"
import { Text as NativeText, Platform, View } from "react-native"
import type { TextProps } from "react-native"

/** Every app draws the dark theme. */
export const palette = colors.dark

function nativeTextStyle(role: TypeRole) {
  const metrics = textStyle(role)
  // The two Plex TTFs register as separate families on Apple platforms.
  if (metrics.fontFamily === fontFamilies.mono)
    metrics.fontFamily =
      metrics.fontWeight === 600 ? "IBMPlexMono-SemiBold" : "IBMPlexMono-Medium"
  return metrics
}

/** The colour a control gives the words and icons in it, as CSS `color` does. */
const ForegroundContext = createContext<string | undefined>(undefined)
export const Foreground = ForegroundContext.Provider
export function useForeground() {
  return useContext(ForegroundContext)
}

/** Draws each run of text in `children` through `render`, since React Native only accepts text inside `<Text>`. */
export function textRuns(
  children: ReactNode,
  render: (text: string) => ReactNode
): ReactNode {
  const isText = (node: ReactNode) =>
    typeof node === "string" || typeof node === "number"
  const parts = React.Children.toArray(children)
  if (parts.every(isText)) return parts.length ? render(parts.join("")) : null
  return parts.map((part, index) =>
    isText(part) ? (
      <Fragment key={"text-" + index}>{render(String(part))}</Fragment>
    ) : (
      part
    )
  )
}

export function Text({
  type = "body",
  style,
  ...props
}: Pick<TextProps, "accessible" | "numberOfLines" | "style" | "children"> & {
  type?: "body" | "label" | "metadata"
}) {
  const color = useForeground() ?? palette.foreground
  const text = (
    <NativeText {...props} style={[nativeTextStyle(type), { color }, style]} />
  )
  if (Platform.OS !== "macos" || props.accessible === false) return text
  // Fabric 0.83's AppKit paragraph has no AX element. Its enclosing View can
  // expose the painted text as a single static text element to VoiceOver.
  return (
    <View accessible accessibilityRole="text">
      {text}
    </View>
  )
}
