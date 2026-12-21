import React, { useState } from "react"
import { colors } from "@jackkkonggg/vega-tokens"
import { Platform, View } from "react-native"

import { Action } from "./action"
import { Button } from "./controls"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./disclosure"
import { Badge, Card, Separator, Spinner } from "./display"
import { Icon, Text, textHeightRounding, usePalette } from "./foundations"
import { Item, ItemContent, ItemDescription, ItemTitle } from "./item"
import { MorphIcon } from "./morph-icon"
import { DisclosurePanel } from "./motion-parts"
import { useControlRadii } from "./radius"
import { ShimmerText } from "./shimmer-text"

export function Attachment({
  preview,
  icon,
  uploading = false,
  filename,
  detail,
  onOpen,
  onRemove,
}: {
  preview?: React.ReactNode
  icon?: React.ReactNode
  uploading?: boolean
  filename: string
  detail?: string
  onOpen?: () => void
  onRemove?: () => void
}) {
  const radii = useControlRadii()
  const palette = usePalette()
  if (preview || icon || uploading) {
    const content = (
      <>
        {preview ? (
          <View
            style={{
              width: "100%",
              aspectRatio: 1,
              overflow: "hidden",
              borderRadius: radii.md,
            }}
          >
            {preview}
          </View>
        ) : (
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radii.lg,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: palette.muted,
            }}
          >
            {uploading ? <Spinner /> : icon}
          </View>
        )}
        <View
          style={
            preview ? { gap: 2, paddingHorizontal: 4 } : { flex: 1, gap: 2 }
          }
        >
          {uploading ? (
            <View style={{ height: 20, justifyContent: "center" }}>
              <ShimmerText type="label" color={palette.foreground}>
                {filename}
              </ShimmerText>
            </View>
          ) : (
            <Text type="label" numberOfLines={1} style={{ lineHeight: 17.5 }}>
              {filename}
            </Text>
          )}
          {detail && (
            <Text
              type="caption"
              style={{ color: palette["muted-foreground"], lineHeight: 16 }}
            >
              {detail}
            </Text>
          )}
        </View>
      </>
    )
    return (
      <Card
        style={
          preview
            ? { padding: 8, gap: 8, width: 120 }
            : {
                padding: 8,
                gap: 8,
                flexDirection: "row",
                alignItems: "center",
              }
        }
      >
        {onOpen ? (
          <Action
            accessibilityLabel={filename}
            onPress={onOpen}
            style={{
              flexDirection: preview ? "column" : "row",
              gap: 8,
              paddingHorizontal: 0,
              paddingVertical: 0,
              ...(!preview && { flex: 1 }),
            }}
          >
            {content}
          </Action>
        ) : (
          content
        )}
        {onRemove && (
          <Action
            accessibilityLabel={
              uploading ? "Cancel upload" : `Remove ${filename}`
            }
            onPress={onRemove}
            hitSlop={10}
            style={{
              width: 24,
              minHeight: 24,
              paddingHorizontal: 0,
              paddingVertical: 0,
              justifyContent: "center",
            }}
          >
            <Icon name="close" size={12} color={palette["muted-foreground"]} />
          </Action>
        )}
      </Card>
    )
  }
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <View style={{ flex: 1 }}>
        <Item
          aria-label={[filename, detail].filter(Boolean).join(", ")}
          onPress={onOpen}
        >
          <ItemContent>
            <ItemTitle>{filename}</ItemTitle>
            {detail && <ItemDescription>{detail}</ItemDescription>}
          </ItemContent>
        </Item>
      </View>
      {onRemove && (
        <Button
          size="sm"
          variant="ghost"
          aria-label={"Remove " + filename}
          onClick={onRemove}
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
  const radii = useControlRadii()
  const [lines, setLines] = useState(1)
  const lineHeight = 22.75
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
          onTextLayout={
            Platform.OS === "macos"
              ? (event) => setLines(event.nativeEvent.lines.length)
              : undefined
          }
          style={{
            lineHeight,
            marginBottom: -textHeightRounding(lines * lineHeight),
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
    <View style={{ gap: 4, alignItems: outgoing ? "flex-end" : "flex-start" }}>
      {(author || time) && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          {!!author && <Text type="label-strong">{author}</Text>}
          {!!time && <Text type="metadata">{time}</Text>}
        </View>
      )}
      {children}
    </View>
  )
}
export function Marker({ children }: { children: string }) {
  const p = usePalette()
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Separator />
      </View>
      <Text
        type="body-sm"
        style={{ color: p["muted-foreground"], lineHeight: 20 }}
      >
        {children}
      </Text>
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
          <MorphIcon
            name="chevron"
            active={open}
            color={
              line.status === "error" ? p.destructive : p["muted-foreground"]
            }
            size={16}
          />
        }
      />
      <DisclosurePanel open={open}>
        <View
          style={{
            marginTop: 8,
            marginLeft: 8 - 1, // Centre the hairline under the 16-point glyph.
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
  const [open, setOpen] = useState(false)
  const p = usePalette()
  return (
    <View style={{ gap: 4 }}>
      {status && <Badge>{status}</Badge>}
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger
          aria-label={title}
          style={{ minHeight: 48, paddingHorizontal: 0, paddingVertical: 12 }}
        >
          <Text accessible={false} type="label" style={{ flex: 1 }}>
            {title}
          </Text>
          <MorphIcon
            name="chevron"
            active={open}
            color={p["muted-foreground"]}
            size={16}
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <View style={{ paddingBottom: 16 }}>{children}</View>
        </CollapsibleContent>
      </Collapsible>
    </View>
  )
}
export {
  MessageEntrySurface,
  MessageScroller,
  type MessageScrollerHandle,
  type MessageScrollerState,
} from "./message-scroller"
