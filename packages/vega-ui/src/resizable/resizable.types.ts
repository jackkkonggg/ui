/**
 * Resizable's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/resizable.tsx`) is compound: a `ResizablePanelGroup` of
 * `ResizablePanel`s with a `ResizableHandle` between each pair. Sizes are percentages of the group, and a layout lists
 * every panel's size in order, summing to 100. Hosts accept at least these props with these meanings and may add
 * platform props, but never rename or reinterpret them.
 */
import type * as React from "react"

export type ResizablePanelGroupProps = {
  layout?: number[]
  defaultLayout?: number[]
  /** Runs on every step of a key or drag, with the whole layout. */
  onLayoutChange?: (layout: number[]) => void
  /** Runs once an interaction that changed the layout ends: the key comes up, the pointer lifts, or a panel collapses. */
  onLayoutCommit?: (layout: number[]) => void
  /** @defaultValue "horizontal" */
  orientation?: "horizontal" | "vertical"
  /** No handle moves or takes focus. */
  disabled?: boolean
  /** Percent an arrow moves a handle. @defaultValue 1 */
  step?: number
  /** Percent Shift with an arrow moves a handle. @defaultValue 10 */
  largeStep?: number
  children?: React.ReactNode
}

export type ResizablePanelProps = {
  /** Percent of the group. */
  defaultSize?: number
  minSize?: number
  maxSize?: number
  /** The panel can collapse below `minSize` to `collapsedSize`: with Enter on its handle, or by dragging past half way. */
  collapsible?: boolean
  /** @defaultValue 0 */
  collapsedSize?: number
  children?: React.ReactNode
}

export type ResizableHandleProps = {
  /** Draws a grip on the handle. */
  withHandle?: boolean
  disabled?: boolean
  "aria-label"?: string
}
