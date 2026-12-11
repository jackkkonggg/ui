import React, { useEffect, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { Action } from "./action"
import type { ButtonProps } from "./controls"
import { hoverEvents, macKeys } from "./focus"
import { Text, usePalette } from "./foundations"
import { Overlay } from "./overlay"
import type { OverlaySide } from "./overlay-placement"

export function HoverCard({
  label,
  children,
  tooltip = false,
  side = tooltip ? "top" : "bottom",
  trigger,
  framed = tooltip,
  preferredWidth = tooltip ? 112 : 256,
  triggerStyle,
  openDelay = 0,
  closeDelay = 100,
}: {
  label: string
  children: React.ReactNode
  tooltip?: boolean
  side?: OverlaySide
  trigger?: React.ReactNode
  framed?: boolean
  preferredWidth?: number
  triggerStyle?: ButtonProps["style"]
  openDelay?: number
  closeDelay?: number
}) {
  const anchor = useRef<View>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [visible, show] = useState(false)
  const focused = useRef(false),
    pinned = useRef(false)
  const p = usePalette()
  function schedule(next: boolean, delay: number) {
    clearTimeout(timer.current)
    if (!delay) {
      show(next)
      return
    }
    timer.current = setTimeout(() => show(next), delay)
  }
  function leave() {
    if (!pinned.current && !focused.current) schedule(false, closeDelay)
  }
  function dismiss() {
    pinned.current = false
    schedule(false, 0)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <Action
        ref={anchor}
        framed={framed}
        style={{ minHeight: 38, paddingHorizontal: 14, ...triggerStyle }}
        accessibilityLabel={label}
        accessibilityState={{ expanded: visible }}
        onHoverIn={() => schedule(true, openDelay)}
        onHoverOut={leave}
        onFocus={() => {
          focused.current = true
          schedule(true, 0)
        }}
        onBlur={() => {
          focused.current = false
          pinned.current = false
          leave()
        }}
        onPress={() => {
          pinned.current = !pinned.current
          schedule(pinned.current, 0)
        }}
        {...macKeys(["Escape"], dismiss)}
      >
        {trigger ?? label}
      </Action>
      {visible && (
        <Overlay
          anchor={anchor}
          returnFocus={anchor}
          modal={false}
          preferredWidth={preferredWidth}
          side={side}
          align="center"
          onDismiss={dismiss}
          panelStyle={
            tooltip
              ? {
                  backgroundColor: p.foreground,
                  borderWidth: 0,
                  borderRadius: radii.md,
                }
              : undefined
          }
        >
          <View
            {...hoverEvents(() => schedule(true, 0), leave)}
            style={{
              paddingVertical: tooltip ? 5 : 12,
              paddingHorizontal: tooltip ? 8 : 12,
              gap: 2,
              alignItems: tooltip ? "center" : "stretch",
            }}
          >
            {children}
          </View>
        </Overlay>
      )}
    </>
  )
}
export function Tooltip({
  label,
  hint,
  side,
  preferredWidth,
}: {
  label: string
  hint: string
  side?: OverlaySide
  preferredWidth?: number
}) {
  const p = usePalette()
  return (
    <HoverCard
      label={label}
      tooltip
      side={side}
      preferredWidth={preferredWidth}
    >
      <Text type="caption" style={{ color: p.background }}>
        {hint}
      </Text>
    </HoverCard>
  )
}
