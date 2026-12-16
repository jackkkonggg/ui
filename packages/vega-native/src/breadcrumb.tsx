import React from "react"
import type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
} from "@jackkkonggg/vega-ui/breadcrumb"
import { View } from "react-native"

import { Action } from "./action"
import { Foreground, Icon, Text, usePalette } from "./foundations"

export function Breadcrumb({ children }: BreadcrumbProps) {
  return <View accessibilityLabel="Breadcrumb">{children}</View>
}
export function BreadcrumbList({ children }: BreadcrumbListProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6,
      }}
    >
      {children}
    </View>
  )
}
export function BreadcrumbItem({ children }: BreadcrumbItemProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {children}
    </View>
  )
}
/** Native has no URLs, so `href` is accepted for the shared contract and the link acts through `onClick`. */
export function BreadcrumbLink({ onClick, children }: BreadcrumbLinkProps) {
  const p = usePalette()
  return (
    <Action
      accessibilityRole="link"
      style={{ paddingHorizontal: 0 }}
      onPress={onClick}
    >
      <Foreground color={p["muted-foreground"]}>
        {typeof children === "string" ? (
          <Text type="body-sm">{children}</Text>
        ) : (
          children
        )}
      </Foreground>
    </Action>
  )
}
export function BreadcrumbPage({ children }: BreadcrumbPageProps) {
  return (
    <Text type="body-sm" accessibilityRole="text">
      {children}
    </Text>
  )
}
export function BreadcrumbSeparator({ children }: BreadcrumbSeparatorProps) {
  const p = usePalette()
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants">
      {children ?? (
        <Icon name="caret-right" size={14} color={p["muted-foreground"]} />
      )}
    </View>
  )
}
/** Stands for crumbs that are collapsed, often as the trigger of a menu that lists them. */
export function BreadcrumbEllipsis(_props: BreadcrumbEllipsisProps) {
  return (
    <Text accessibilityLabel="More" type="body-sm">
      …
    </Text>
  )
}
