import React, { createContext, use } from "react"
import type {
  ItemActionsProps,
  ItemContentProps,
  ItemDescriptionProps,
  ItemMediaProps,
  ItemProps,
  ItemSize,
  ItemTitleProps,
  ItemVariant,
} from "@jackkkonggg/vega-ui/item"
import { View, type ViewStyle } from "react-native"

import { Action } from "./action"
import { Foreground, Text, usePalette } from "./foundations"
import { useControlRadii } from "./radius"

type ItemLook = { variant?: ItemVariant; size: ItemSize; pressable: boolean }
const ItemContext = createContext<ItemLook>({
  size: "default",
  pressable: false,
})

/**
 * A row of media, content and actions. Without a `variant` it is a plain row in a list; with one it is framed. Web
 * makes an item a link through `render`; native takes `onPress` and reads the item as one button, named by
 * `aria-label` or its text.
 */
export function Item({
  variant,
  size = "default",
  children,
  onPress,
  style,
  "aria-label": ariaLabel,
}: Omit<ItemProps, "variant"> & {
  variant?: ItemVariant
  onPress?: () => void
  style?: ViewStyle
  "aria-label"?: string
}) {
  const radii = useControlRadii()
  const p = usePalette()
  const padding = size === "default" ? 16 : size === "sm" ? 12 : 10
  const look: ViewStyle | undefined = variant && {
    borderColor: variant === "outline" ? p.border : "transparent",
    borderWidth: 1,
    borderRadius: radii.lg,
    ...(variant === "muted" && { backgroundColor: p.muted + "80" }),
    gap: size === "default" ? 14 : size === "sm" ? 10 : 8,
    paddingHorizontal: padding,
    paddingVertical: padding - 2,
  }
  return (
    <ItemContext value={{ variant, size, pressable: !!onPress }}>
      {onPress ? (
        <Action
          framed={!variant || variant === "outline"}
          style={{ ...look, ...style }}
          accessibilityLabel={ariaLabel}
          onPress={onPress}
        >
          {children}
        </Action>
      ) : (
        <View
          accessibilityLabel={ariaLabel}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingVertical: 8,
            ...look,
            ...style,
          }}
        >
          {children}
        </View>
      )}
    </ItemContext>
  )
}
export function ItemMedia({ variant = "default", children }: ItemMediaProps) {
  const radii = useControlRadii()
  const p = usePalette()
  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        ...(variant === "icon" && {
          width: 32,
          height: 32,
          borderRadius: radii.sm,
          borderWidth: 1,
          borderColor: p.border,
          backgroundColor: p.muted,
        }),
        ...(variant === "image" && {
          width: 40,
          height: 40,
          borderRadius: radii.sm,
          overflow: "hidden",
        }),
      }}
    >
      <Foreground color={p.foreground} iconSize={16}>
        {children}
      </Foreground>
    </View>
  )
}
export function ItemContent({ children }: ItemContentProps) {
  return <View style={{ flex: 1, gap: 4 }}>{children}</View>
}
export function ItemTitle({ children }: ItemTitleProps) {
  const { variant, pressable } = use(ItemContext)
  return (
    <Text
      style={{ lineHeight: 19 }}
      type={variant ? "label" : "label-strong"}
      accessible={!pressable}
    >
      {children}
    </Text>
  )
}
export function ItemDescription({ children }: ItemDescriptionProps) {
  const p = usePalette()
  const { size, pressable } = use(ItemContext)
  return (
    <Text
      accessible={!pressable}
      type="body-sm"
      style={{
        color: p["muted-foreground"],
        lineHeight: 21,
        ...(size === "xs" && { fontSize: 12, lineHeight: 16 }),
      }}
    >
      {children}
    </Text>
  )
}
export function ItemActions({ children }: ItemActionsProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {children}
    </View>
  )
}
