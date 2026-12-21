import React, { createContext, useId, useRef, useState } from "react"
import {
  initialLayout,
  panelConstraints,
  rememberCollapsed,
  resizableKey,
  resizableKeys,
  resizeAt,
  sameLayout,
  type CollapsedSizes,
  type PanelConstraints,
  type ResizableHandleProps,
  type ResizablePanelGroupProps as ResizablePanelGroupContract,
  type ResizablePanelProps,
} from "@jackkkonggg/vega-ui/resizable"
import { Animated, View, type ViewStyle } from "react-native"

import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useDirection } from "./direction"
import {
  hoverEvents,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { motion, useMotionValue } from "./motion"
import { useControlRadii } from "./radius"

/**
 * Resizable as web's compound parts: a `ResizablePanelGroup` of `ResizablePanel`s with a `ResizableHandle` between
 * each pair. Sizes are percentages, and every change goes through the shared model (`@jackkkonggg/vega-ui/resizable`):
 * panels keep their `minSize` and `maxSize`, collapsible ones collapse, and a handle's keys follow web.
 */
type PanelEntry = PanelConstraints & { id: string }
type GroupState = {
  layout: readonly number[]
  panels: Collection<PanelEntry>
  handles: Collection<string>
  vertical: boolean
  disabled: boolean
  options: { step: number; largeStep: number }
  /** The group's length along its axis, in points, for turning a drag into percent. */
  length: number
  /** Moves to `next`, reporting it; `commit` also reports it as the end of an interaction. */
  change: (next: number[], commit: boolean) => void
  commit: () => void
  remembered: React.RefObject<CollapsedSizes>
}
const GroupContext = createContext<GroupState | null>(null)

export type ResizablePanelGroupProps = ResizablePanelGroupContract & {
  style?: ViewStyle
}

export function ResizablePanelGroup({
  layout: layoutProp,
  defaultLayout,
  onLayoutChange,
  onLayoutCommit,
  orientation = "horizontal",
  disabled = false,
  step = 1,
  largeStep = 10,
  style,
  children,
}: ResizablePanelGroupProps) {
  const radii = useControlRadii()
  const panels = useCollection<PanelEntry>()
  const handles = useCollection<string>()
  const [own, setOwn] = useState<number[] | undefined>(defaultLayout)
  const [length, setLength] = useState(0)
  const remembered = useRef<CollapsedSizes>({})
  const committed = useRef<readonly number[] | undefined>(undefined)
  const p = usePalette()
  const vertical = orientation === "vertical"
  const constraints = panels.items
  const fallback = constraints.length ? initialLayout(constraints) : []
  const layout =
    layoutProp ?? (own?.length === constraints.length ? own : fallback)
  function change(next: number[], commit: boolean) {
    if (!sameLayout(next, layout)) {
      remembered.current = rememberCollapsed(
        layout,
        next,
        constraints,
        remembered.current
      )
      if (layoutProp === undefined) setOwn(next)
      onLayoutChange?.(next)
    }
    if (commit) report(next)
  }
  function report(next: readonly number[]) {
    if (committed.current && sameLayout(committed.current, next)) return
    committed.current = next
    onLayoutCommit?.([...next])
  }
  return (
    <GroupContext
      value={{
        layout,
        panels,
        handles,
        vertical,
        disabled,
        options: { step, largeStep },
        length,
        change,
        commit: () => report(layout),
        remembered,
      }}
    >
      <View
        onLayout={(e) =>
          setLength(
            vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width
          )
        }
        style={{
          minHeight: 130,
          flexDirection: vertical ? "column" : "row",
          borderWidth: 1,
          borderColor: p.border,
          borderRadius: radii.md,
          overflow: "hidden",
          ...style,
        }}
      >
        <CollectionScope collection={panels}>
          <CollectionScope collection={handles}>{children}</CollectionScope>
        </CollectionScope>
      </View>
    </GroupContext>
  )
}

export function ResizablePanel({
  defaultSize,
  minSize,
  maxSize,
  collapsible,
  collapsedSize,
  children,
}: ResizablePanelProps) {
  const group = useRequired(
    GroupContext,
    "ResizablePanel",
    "ResizablePanelGroup"
  )
  const id = useId()
  const constraints = panelConstraints({
    defaultSize,
    minSize,
    maxSize,
    collapsible,
    collapsedSize,
  })
  useCollectionItem(group.panels.registry, id, { ...constraints, id })
  const index = group.panels.items.findIndex((panel) => panel.id === id)
  const size = group.layout[index]
  return (
    <View
      style={{
        // Until the panels have registered, share the space evenly.
        flex: size ?? 1,
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      {children}
    </View>
  )
}

const arrows = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]

export function ResizableHandle({
  withHandle = false,
  disabled: handleDisabled = false,
  "aria-label": ariaLabel = "Resize panels",
}: ResizableHandleProps) {
  const group = useRequired(
    GroupContext,
    "ResizableHandle",
    "ResizablePanelGroup"
  )
  const id = useId()
  useCollectionItem(group.handles.registry, id, id)
  const handle = group.handles.items.indexOf(id)
  const radii = useControlRadii()
  const p = usePalette()
  const direction = useDirection()
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [dragging, setDragging] = useState(false)
  const start = useRef({ at: 0, layout: [] as readonly number[] })
  const tint = useMotionValue(Number(hovered || dragging), motion.snap)
  const color = tint.interpolate({
    inputRange: [0, 1],
    outputRange: [p.border, p["muted-foreground"]],
  })
  const disabled = group.disabled || handleDisabled || handle < 0
  const { layout, vertical } = group
  const panels = group.panels.items
  const orientation = vertical ? "vertical" : "horizontal"
  function key(name: string, shift: boolean) {
    const next = resizableKey(
      layout,
      panels,
      handle,
      name,
      group.remembered.current,
      { orientation, direction, shift, ...group.options }
    )
    // Enter collapses or expands at once, so it commits as it lands; the other keys commit on key-up.
    if (next) group.change(next, name === "Enter")
  }
  const position = (event: { nativeEvent: { pageX: number; pageY: number } }) =>
    vertical ? event.nativeEvent.pageY : event.nativeEvent.pageX
  return (
    <Animated.View
      {...vegaFocusProps}
      focusable={!disabled}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={ariaLabel}
      accessibilityState={{ disabled }}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(layout[handle] ?? 0),
      }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        if (disabled) return
        const forward = vertical
          ? "ArrowDown"
          : direction === "rtl"
            ? "ArrowLeft"
            : "ArrowRight"
        const back = vertical
          ? "ArrowUp"
          : direction === "rtl"
            ? "ArrowRight"
            : "ArrowLeft"
        key(e.nativeEvent.actionName === "increment" ? forward : back, false)
        group.commit()
      }}
      {...(!disabled &&
        keyboardProps([...resizableKeys(orientation)], key, {
          withShift: arrows,
          onKeyUp: () => group.commit(),
        }))}
      hitSlop={{ top: 6, left: 6, bottom: 6, right: 6 }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...hoverEvents(
        () => setHovered(true),
        () => setHovered(false)
      )}
      onStartShouldSetResponder={() => !disabled}
      onResponderGrant={(e) => {
        setDragging(true)
        start.current = { at: position(e), layout }
      }}
      onResponderMove={(e) => {
        if (group.length <= 20) return
        const delta = ((position(e) - start.current.at) * 100) / group.length
        group.change(
          resizeAt(start.current.layout, panels, handle, delta),
          false
        )
      }}
      onResponderRelease={() => {
        setDragging(false)
        group.commit()
      }}
      onResponderTerminate={() => {
        setDragging(false)
        group.commit()
      }}
      style={[
        {
          ...macCursor(vertical ? "row-resize" : "col-resize"),
          ...(vertical ? { height: 1 } : { width: 1 }),
          zIndex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: color,
        },
        macFocusOutline(focused, p.ring),
      ]}
    >
      {withHandle && (
        <Animated.View
          pointerEvents="none"
          style={{
            width: vertical ? 24 : 4,
            height: vertical ? 4 : 24,
            borderRadius: radii.sm,
            backgroundColor: color,
          }}
        />
      )}
    </Animated.View>
  )
}
