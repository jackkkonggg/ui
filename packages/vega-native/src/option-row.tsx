import React, { type ComponentProps, type ReactNode } from "react"
import { StyleSheet, View, type TextStyle } from "react-native"

import { Action } from "./action"
import { Foreground, Text, textRuns, usePalette } from "./foundations"
import { presentsAnchored } from "./overlay-presentation"

/** A menu, combobox or command row: its marks and shortcut sit around a label that fills the width. */
export function OptionRow({
  compact = presentsAnchored(false),
  leading,
  trailing,
  color,
  labelStyle,
  style,
  children,
  ...props
}: ComponentProps<typeof Action> & {
  /** The desktop row; otherwise it keeps a touch target's height. */
  compact?: boolean
  leading?: ReactNode
  trailing?: ReactNode
  color?: string
  labelStyle?: TextStyle
}) {
  const palette = usePalette()
  return (
    <Action
      {...props}
      style={{
        gap: 8,
        ...(compact && {
          minHeight: 32,
          paddingVertical: 4,
          paddingHorizontal: 8,
        }),
        ...style,
      }}
    >
      <Foreground color={color ?? palette.foreground} iconSize={16}>
        {leading}
        {textRuns(children, (run) => (
          <Text
            type="body-sm"
            accessible={false}
            style={{ flexGrow: 1, flexShrink: 1, ...labelStyle }}
          >
            {run}
          </Text>
        ))}
        {trailing}
      </Foreground>
    </Action>
  )
}

/** The muted heading of a group of options. */
export function OptionLabel({
  children,
  style,
}: {
  children?: ReactNode
  style?: TextStyle
}) {
  const palette = usePalette()
  return (
    <Text
      type="caption"
      style={{
        color: palette["muted-foreground"],
        paddingHorizontal: 8,
        paddingVertical: 6,
        ...style,
      }}
    >
      {children}
    </Text>
  )
}

export function OptionSeparator({
  height = StyleSheet.hairlineWidth,
}: {
  height?: number
}) {
  const palette = usePalette()
  return (
    <View
      style={{
        height,
        marginVertical: 4,
        marginHorizontal: -4,
        backgroundColor: palette.border,
      }}
    />
  )
}
