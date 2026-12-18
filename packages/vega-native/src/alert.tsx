import React, { Children, createContext, isValidElement, use } from "react"
import type {
  AlertActionProps,
  AlertDescriptionProps,
  AlertProps,
  AlertTitleProps,
} from "@jackkkonggg/vega-ui/alert"
import { Platform, View, type ViewStyle } from "react-native"

import { Foreground, Panel, Text, usePalette } from "./foundations"

type Tone = { title: string; description: string }
const AlertTone = createContext<Tone | null>(null)

function useTone(): Tone {
  const p = usePalette()
  return (
    use(AlertTone) ?? {
      title: p.foreground,
      description: p["muted-foreground"],
    }
  )
}

/**
 * Web lays its alert out on a grid: an icon child in the first column, the title and description beside it, and the
 * action at the end. Native sorts its children into the same three places by part.
 */
export function Alert({
  variant = "default",
  children,
  style,
  textColor,
}: AlertProps & {
  style?: ViewStyle
  /** The colour of the title and description, for an alert drawn on a custom background. */
  textColor?: string
}) {
  const p = usePalette()
  const destructive = variant === "destructive"
  const tone = {
    title: textColor ?? (destructive ? p.destructive : p.foreground),
    description:
      textColor ?? (destructive ? p.destructive : p["muted-foreground"]),
  }
  const leading: React.ReactNode[] = []
  const body: React.ReactNode[] = []
  const trailing: React.ReactNode[] = []
  for (const child of Children.toArray(children)) {
    const part = isValidElement(child) ? child.type : undefined
    if (part === AlertTitle || part === AlertDescription) body.push(child)
    else if (part === AlertAction) trailing.push(child)
    else leading.push(child)
  }
  return (
    <AlertTone value={tone}>
      <Panel
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 10,
          paddingHorizontal: 16,
          paddingVertical: 12,
          ...style,
        }}
      >
        {leading.length > 0 && (
          <View style={{ marginTop: 2 }}>
            <Foreground color={tone.title} iconSize={16}>
              {leading}
            </Foreground>
          </View>
        )}
        <View style={{ flex: 1, gap: 2 }}>{body}</View>
        {trailing}
      </Panel>
    </AlertTone>
  )
}
export function AlertTitle({ children }: AlertTitleProps) {
  const tone = useTone()
  return (
    <Text type="label" style={{ lineHeight: 20, color: tone.title }}>
      {children}
    </Text>
  )
}
export function AlertDescription({ children }: AlertDescriptionProps) {
  const tone = useTone()
  return (
    <Foreground color={tone.description}>
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          type="body-sm"
          style={{
            lineHeight: 20,
            letterSpacing: Platform.OS === "macos" ? -0.025 : 0,
          }}
        >
          {children}
        </Text>
      ) : (
        <View style={{ gap: 4 }}>{children}</View>
      )}
    </Foreground>
  )
}
export function AlertAction({ children }: AlertActionProps) {
  return <View style={{ alignSelf: "center" }}>{children}</View>
}
