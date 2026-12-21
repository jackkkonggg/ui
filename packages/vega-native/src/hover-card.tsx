import React, { createContext, use, useEffect, useRef } from "react"
import { controlHeights, controlPadding } from "@jackkkonggg/vega-tokens"
import {
  closeDelay as modelCloseDelay,
  openDelay as modelOpenDelay,
  type OverlayAlign,
  type OverlaySide,
} from "@jackkkonggg/vega-ui/overlay"
import { View, type ViewStyle } from "react-native"

import { Action } from "./action"
import { useControllableState } from "./controllable"
import { controlHeight } from "./controls"
import { hoverEvents } from "./focus"
import { Foreground, Text, textOf, textRuns, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { Overlay } from "./overlay"
import { useControlRadii } from "./radius"

/**
 * Tooltip and HoverCard as web's compound parts. Both open on hover and on keyboard focus after the model's delays
 * (`@jackkkonggg/vega-ui/overlay`), sit beside the page, and close when the pointer and focus have both left. Touch has
 * no hover, so a press pins the content open until the next press, Escape or a press outside.
 */
type HoverKind = "tooltip" | "hover-card"
type HoverState = {
  kind: HoverKind
  open: boolean
  anchor: React.RefObject<View | null>
  /** Opens or closes after `delay` milliseconds, replacing any pending change. */
  schedule: (open: boolean, delay: number) => void
  hoverDelay: number
  focusDelay: number
  leaveDelay: number
  focused: React.RefObject<boolean>
  pinned: React.RefObject<boolean>
}
const HoverContext = createContext<HoverState | null>(null)
function useHover(part: string) {
  const state = use(HoverContext)
  if (!state)
    throw new Error(`${part} must be inside its Tooltip or HoverCard.`)
  return state
}

type HoverRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Milliseconds the pointer rests on the trigger before it opens: 0 for a tooltip, 600 for a card, as on web. */
  delay?: number
  /** Milliseconds it stays after the pointer leaves: 0 for a tooltip, 300 for a card, as on web. */
  closeDelay?: number
  children?: React.ReactNode
}

function HoverRoot({
  kind,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delay,
  closeDelay,
  children,
}: HoverRootProps & { kind: HoverKind }) {
  const [open, setOpen] = useControllableState(
    openProp,
    defaultOpen,
    onOpenChange
  )
  const timing = { delay, closeDelay }
  const anchor = useRef<View>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const focused = useRef(false),
    pinned = useRef(false)
  // The timer outlives a render, so it reads the latest setter rather than the one it closed over.
  const latest = useRef({ open, setOpen })
  latest.current = { open, setOpen }
  useEffect(() => () => clearTimeout(timer.current), [])
  const state: HoverState = {
    kind,
    open,
    anchor,
    schedule(next, wait) {
      clearTimeout(timer.current)
      const apply = () => {
        if (latest.current.open !== next) latest.current.setOpen(next)
      }
      if (wait) timer.current = setTimeout(apply, wait)
      else apply()
    },
    hoverDelay: modelOpenDelay(kind, "pointer", false, timing) ?? 0,
    // A card waits for keyboard focus as long as for the pointer, so tabbing past links doesn't flash it.
    focusDelay: modelOpenDelay(kind, "focus", false, timing) ?? 0,
    leaveDelay: modelCloseDelay(kind, timing) ?? 0,
    focused,
    pinned,
  }
  return <HoverContext value={state}>{children}</HoverContext>
}

function leave(state: HoverState) {
  if (!state.pinned.current && !state.focused.current)
    state.schedule(false, state.leaveDelay)
}
function dismiss(state: HoverState) {
  state.pinned.current = false
  state.schedule(false, 0)
}

type HoverTriggerProps = {
  "aria-label"?: string
  children?: React.ReactNode
  /** Draws the trigger with an input-coloured border, like an outline button. */
  framed?: boolean
  style?: ViewStyle
}

function HoverTrigger({
  part,
  "aria-label": ariaLabel,
  children,
  framed,
  style,
}: HoverTriggerProps & { part: string }) {
  const state = useHover(part)
  return (
    <Action
      ref={state.anchor}
      framed={framed ?? state.kind === "tooltip"}
      style={{
        minHeight: controlHeight(controlHeights.default),
        paddingHorizontal: controlPadding.default,
        ...style,
      }}
      accessibilityLabel={ariaLabel ?? textOf(children)}
      accessibilityState={{ expanded: state.open }}
      onHoverIn={() => state.schedule(true, state.hoverDelay)}
      onHoverOut={() => leave(state)}
      onFocus={() => {
        state.focused.current = true
        state.schedule(true, state.focusDelay)
      }}
      onBlur={() => {
        state.focused.current = false
        state.pinned.current = false
        leave(state)
      }}
      onPress={() => {
        state.pinned.current = !state.pinned.current
        state.schedule(state.pinned.current, 0)
      }}
      {...keyboardProps(["Escape"], () => dismiss(state))}
    >
      {children}
    </Action>
  )
}

type HoverContentProps = {
  side?: OverlaySide
  align?: OverlayAlign
  sideOffset?: number
  alignOffset?: number
  /** Width the content prefers, in points. */
  preferredWidth?: number
  children?: React.ReactNode
}

function HoverContent({
  part,
  side,
  align = "center",
  sideOffset,
  alignOffset,
  preferredWidth,
  children,
}: HoverContentProps & { part: string }) {
  const radii = useControlRadii()
  const state = useHover(part)
  const p = usePalette()
  const tooltip = state.kind === "tooltip"
  if (!state.open) return null
  return (
    <Overlay
      anchor={state.anchor}
      returnFocus={state.anchor}
      modal={false}
      staysAnchored
      frequency={tooltip ? "hint" : "occasional"}
      preferredWidth={preferredWidth ?? (tooltip ? 112 : 256)}
      side={side ?? (tooltip ? "top" : "bottom")}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      onDismiss={() => dismiss(state)}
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
      <HoverContext value={state}>
        <View
          {...hoverEvents(
            () => state.schedule(true, 0),
            () => leave(state)
          )}
          style={{
            paddingVertical: tooltip ? 5 : 12,
            paddingHorizontal: tooltip ? 8 : 12,
            gap: 2,
            alignItems: tooltip ? "center" : "stretch",
          }}
        >
          {tooltip ? (
            <Foreground color={p.background} inverse>
              {textRuns(children, (text) => (
                <Text type="caption">{text}</Text>
              ))}
            </Foreground>
          ) : (
            textRuns(children, (text) => <Text type="body-sm">{text}</Text>)
          )}
        </View>
      </HoverContext>
    </Overlay>
  )
}

export type TooltipProps = HoverRootProps
export function Tooltip(props: TooltipProps) {
  return <HoverRoot {...props} kind="tooltip" />
}
export function TooltipTrigger(props: HoverTriggerProps) {
  return <HoverTrigger {...props} part="TooltipTrigger" />
}
export function TooltipContent(props: HoverContentProps) {
  return <HoverContent {...props} part="TooltipContent" />
}

export type HoverCardProps = HoverRootProps
export function HoverCard(props: HoverCardProps) {
  return <HoverRoot {...props} kind="hover-card" />
}
export function HoverCardTrigger(props: HoverTriggerProps) {
  return <HoverTrigger {...props} part="HoverCardTrigger" />
}
export function HoverCardContent(props: HoverContentProps) {
  return <HoverContent {...props} part="HoverCardContent" />
}
