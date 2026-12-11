import React, { useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { Action } from "./action"
import { Button } from "./controls"
import { Badge, Item, Separator } from "./display"
import { Icon, Text, usePalette } from "./foundations"
import { DisclosureCaret, DisclosurePanel } from "./motion-parts"
import { Collapsible } from "./navigation"
import { ShimmerText } from "./shimmer-text"

export function Attachment({
  filename,
  detail,
  onOpen,
  onRemove,
}: {
  filename: string
  detail?: string
  onOpen?: () => void
  onRemove?: () => void
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <View style={{ flex: 1 }}>
        <Item title={filename} description={detail} onPress={onOpen} />
      </View>
      {onRemove && (
        <Button
          size="sm"
          variant="ghost"
          accessibilityLabel={"Remove " + filename}
          onPress={onRemove}
        >
          Remove
        </Button>
      )}
    </View>
  )
}
export type BubbleVariant =
  | "default"
  | "secondary"
  | "muted"
  | "tinted"
  | "outline"
  | "ghost"
  | "destructive"
export function Bubble({
  children,
  outgoing = false,
  variant = outgoing ? "default" : "muted",
}: {
  children: React.ReactNode
  outgoing?: boolean
  variant?: BubbleVariant
}) {
  const p = usePalette(),
    ghost = variant === "ghost"
  const background = {
    default: p.primary,
    secondary: p.secondary,
    muted: p.muted,
    tinted: p === colors.dark ? "#2e2e2e" : "#e8e8e8",
    outline: p.background,
    ghost: "transparent",
    destructive: p.destructive + (p === colors.dark ? "33" : "1a"),
  }[variant]
  return (
    <View
      style={{
        alignSelf: outgoing ? "flex-end" : "flex-start",
        maxWidth: "100%",
        paddingHorizontal: ghost ? 0 : 12,
        paddingVertical: ghost ? 0 : 8,
        borderRadius: ghost ? 0 : radii.lg,
        borderWidth: ghost ? 0 : 1,
        borderColor: variant === "outline" ? p.border : "transparent",
        backgroundColor: background,
      }}
    >
      {typeof children === "string" ? (
        <Text
          type="body-sm"
          style={{
            lineHeight: 22,
            color:
              variant === "default"
                ? p["primary-foreground"]
                : variant === "destructive"
                  ? p.destructive
                  : p.foreground,
          }}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  )
}
export function Message({
  author,
  children,
  time,
  outgoing = false,
}: {
  author?: string
  children: React.ReactNode
  time?: string
  outgoing?: boolean
}) {
  return (
    <View style={{ gap: 5, alignItems: outgoing ? "flex-end" : "flex-start" }}>
      {(author || time) && (
        <Text type="label-strong">
          {[author, time].filter(Boolean).join(" · ")}
        </Text>
      )}
      {children}
    </View>
  )
}
export function Marker({ children }: { children: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <View style={{ flex: 1 }}>
        <Separator />
      </View>
      <Text type="caption">{children}</Text>
      <View style={{ flex: 1 }}>
        <Separator />
      </View>
    </View>
  )
}
type TraceLineProps = {
  title: string
  icon?: React.ReactNode
  trailing?: React.ReactNode
  description?: string
  status?: "default" | "error" | "running" | "pending"
  onPress?: () => void
  expanded?: boolean
  link?: boolean
  ref?: React.Ref<View>
}
export function TraceLine({
  title,
  icon,
  trailing,
  description,
  status = "default",
  onPress,
  expanded,
  link,
  ref,
}: TraceLineProps) {
  const p = usePalette(),
    color = status === "error" ? p.destructive : p["muted-foreground"]
  const content = (
    <>
      {icon}
      {status === "running" ? (
        <ShimmerText color={color} accessible={!onPress}>
          {title}
        </ShimmerText>
      ) : (
        <Text
          accessible={!onPress}
          numberOfLines={1}
          type="body-sm"
          style={{ flexShrink: 1, color, lineHeight: 20 }}
        >
          {title}
        </Text>
      )}
      {description && (
        <Text
          accessible={!onPress}
          type="body-sm"
          style={{
            color: p["muted-foreground"],
            fontVariant: ["tabular-nums"],
          }}
        >
          {description}
        </Text>
      )}
      {trailing}
    </>
  )
  const style = {
    flexDirection: "row" as const,
    alignSelf: "flex-start" as const,
    alignItems: "center" as const,
    maxWidth: "100%" as const,
    gap: 8,
    opacity: status === "pending" ? 0.6 : 1,
  }
  return onPress ? (
    <Action
      ref={ref}
      accessibilityRole={link ? "link" : "button"}
      accessibilityLabel={[title, description].filter(Boolean).join(", ")}
      accessibilityState={
        typeof expanded === "boolean" ? { expanded } : undefined
      }
      onPress={onPress}
      style={{
        ...style,
        paddingHorizontal: 0,
        paddingVertical: 0,
        minHeight: 20,
        borderWidth: 0,
      }}
    >
      {content}
    </Action>
  ) : (
    <View style={style}>{content}</View>
  )
}
export function TraceDisclosure({
  children,
  defaultOpen = false,
  expanded,
  onExpandedChange,
  ...line
}: Omit<TraceLineProps, "onPress" | "trailing" | "expanded"> & {
  children: React.ReactNode
  defaultOpen?: boolean
  expanded?: boolean
  onExpandedChange?: (open: boolean) => void
}) {
  const [own, set] = useState(defaultOpen),
    open = expanded ?? own,
    p = usePalette()
  return (
    <View>
      <TraceLine
        {...line}
        expanded={open}
        onPress={() => {
          set(!open)
          onExpandedChange?.(!open)
        }}
        trailing={
          <DisclosureCaret open={open} closedAngle={-90} openAngle={0}>
            <Icon name="caret-down" color={p["muted-foreground"]} size={14} />
          </DisclosureCaret>
        }
      />
      <DisclosurePanel open={open}>
        <View
          style={{
            marginTop: 8,
            marginLeft: 7,
            paddingLeft: 16,
            paddingRight: 4,
            borderLeftWidth: 1,
            borderColor: p.border,
            marginBottom: 4,
            gap: 8,
          }}
        >
          {children}
        </View>
      </DisclosurePanel>
    </View>
  )
}

export function Trace({
  title,
  status,
  children,
}: {
  title: string
  status?: string
  children: React.ReactNode
}) {
  return (
    <View style={{ gap: 4 }}>
      {status && <Badge>{status}</Badge>}
      <Collapsible title={title}>{children}</Collapsible>
    </View>
  )
}
export {
  MessageEntrySurface,
  MessageScroller,
  type MessageScrollerHandle,
  type MessageScrollerState,
} from "./message-scroller"
