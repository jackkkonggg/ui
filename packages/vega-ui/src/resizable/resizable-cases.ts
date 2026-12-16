import {
  initialLayout,
  panelConstraints,
  rememberCollapsed,
  resizableKey,
  sameLayout,
  type CollapsedSizes,
} from "./resizable-model"
import type { ResizablePanelProps } from "./resizable.types"

export type ResizableKeyCase = Readonly<{
  name: string
  props: Readonly<{
    orientation?: "horizontal" | "vertical"
    step?: number
    largeStep?: number
    disabled?: boolean
  }>
  panels: readonly Readonly<Omit<ResizablePanelProps, "children">>[]
  direction?: "ltr" | "rtl"
  /** The handle with focus, counting from 0. */
  handle?: number
  /** Each key goes down and comes up on the focused handle. */
  keys: readonly Readonly<{ key: string; shift?: boolean }>[]
  /** Every `onLayoutChange` call, in order. */
  changes: readonly (readonly number[])[]
  /** Every `onLayoutCommit` call, in order: one per key that changed the layout. */
  commits: readonly (readonly number[])[]
}>

/** Replays a case through the model. */
export function replayResizableCase(c: ResizableKeyCase): {
  changes: number[][]
  commits: number[][]
} {
  const panels = c.panels.map(panelConstraints)
  let layout = initialLayout(panels)
  let remembered: CollapsedSizes = {}
  const changes: number[][] = []
  const commits: number[][] = []
  if (c.props.disabled) return { changes, commits }
  for (const { key, shift } of c.keys) {
    const next = resizableKey(layout, panels, c.handle ?? 0, key, remembered, {
      orientation: c.props.orientation,
      direction: c.direction,
      step: c.props.step,
      largeStep: c.props.largeStep,
      shift,
    })
    if (!next || sameLayout(next, layout)) continue
    remembered = rememberCollapsed(layout, next, panels, remembered)
    layout = next
    changes.push(layout)
    commits.push(layout)
  }
  return { changes, commits }
}
