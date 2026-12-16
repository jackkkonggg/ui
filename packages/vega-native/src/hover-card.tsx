import React, { useEffect, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  closeDelay as modelCloseDelay,
  openDelay as modelOpenDelay,
} from "@jackkkonggg/vega-ui/overlay"
import { View } from "react-native"

import { Action } from "./action"
import type { ButtonProps } from "./controls"
import { hoverEvents } from "./focus"
import { Foreground, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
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
  delay,
  closeDelay,
}: {
  label: string
  children: React.ReactNode
  tooltip?: boolean
  side?: OverlaySide
  trigger?: React.ReactNode
  framed?: boolean
  preferredWidth?: number
  triggerStyle?: ButtonProps["style"]
  /** Milliseconds the pointer rests on the trigger before it opens: 0 for a tooltip, 600 for a card, as on web. */
  delay?: number
  /** Milliseconds it stays after the pointer leaves: 0 for a tooltip, 300 for a card, as on web. */
  closeDelay?: number
}) {
  const kind = tooltip ? "tooltip" : "hover-card"
  const timing = { delay, closeDelay }
  const hoverDelay = modelOpenDelay(kind, "pointer", false, timing) ?? 0
  // A card waits for keyboard focus as long as for the pointer, so tabbing past links doesn't flash it.
  const focusDelay = modelOpenDelay(kind, "focus", false, timing) ?? 0
  const leaveDelay = modelCloseDelay(kind, timing) ?? 0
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
    if (!pinned.current && !focused.current) schedule(false, leaveDelay)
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
        onHoverIn={() => schedule(true, hoverDelay)}
        onHoverOut={leave}
        onFocus={() => {
          focused.current = true
          schedule(true, focusDelay)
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
        {...keyboardProps(["Escape"], dismiss)}
      >
        {trigger ?? label}
      </Action>
      {visible && (
        <Overlay
          anchor={anchor}
          returnFocus={anchor}
          modal={false}
          staysAnchored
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
            {tooltip ? (
              <Foreground color={p.background} inverse>
                {children}
              </Foreground>
            ) : (
              children
            )}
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
  return (
    <HoverCard
      label={label}
      tooltip
      side={side}
      preferredWidth={preferredWidth}
    >
      <Text type="caption">{hint}</Text>
    </HoverCard>
  )
}
