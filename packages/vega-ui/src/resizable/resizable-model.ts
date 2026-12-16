/**
 * Resizable layout maths and keys, restated from web ui-sdk (`components/resizable/resizable-layout` and
 * `resizable-api`), which keeps them internal. Sizes are percentages; this covers sizes given as numbers, not ui-sdk's
 * `px` and `rem` strings. The contract cases check it against the real web component.
 */

const epsilon = 1e-6
const sameSize = (a: number, b: number) => Math.abs(a - b) < epsilon
const sum = (sizes: readonly number[]) =>
  sizes.reduce((total, size) => total + size, 0)
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** One panel's limits, in percent. */
export type PanelConstraints = {
  min: number
  max: number
  collapsible: boolean
  collapsed: number
  initial?: number
}

/** Limits from a panel's props, clamped the way ui-sdk clamps them. */
export function panelConstraints(props: {
  defaultSize?: number
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapsedSize?: number
}): PanelConstraints {
  const min = clamp(props.minSize ?? 0, 0, 100)
  const max = clamp(props.maxSize ?? 100, min, 100)
  return {
    min,
    max,
    collapsible: !!props.collapsible,
    collapsed: clamp(props.collapsedSize ?? 0, 0, min),
    initial:
      props.defaultSize === undefined
        ? undefined
        : clamp(props.defaultSize, 0, 100),
  }
}

const lowest = (panel: PanelConstraints) =>
  panel.collapsible ? panel.collapsed : panel.min

/** Whether a panel sits at its collapsed size, below its minimum. */
export const isCollapsed = (panel: PanelConstraints, size: number) =>
  panel.collapsible &&
  size <= panel.collapsed + epsilon &&
  panel.collapsed < panel.min

function allowed(panel: PanelConstraints, size: number) {
  if (size >= panel.min - epsilon && size <= panel.max + epsilon) return true
  return panel.collapsible && sameSize(size, panel.collapsed)
}

function settle(
  panel: PanelConstraints,
  target: number,
  current: number,
  threshold = 0.5
) {
  if (target >= panel.min - epsilon) return clamp(target, panel.min, panel.max)
  if (!panel.collapsible) return panel.min
  const span = panel.min - panel.collapsed
  if (current <= panel.collapsed + epsilon)
    return target > panel.collapsed + span * (1 - threshold) + epsilon
      ? panel.min
      : panel.collapsed
  return target < panel.collapsed + span * threshold - epsilon
    ? panel.collapsed
    : panel.min
}

function shrinkable(count: number, handle: number, forward: boolean) {
  const indices: number[] = []
  if (forward)
    for (let index = handle + 1; index < count; index++) indices.push(index)
  else for (let index = handle; index >= 0; index--) indices.push(index)
  return indices
}

/**
 * The layout after moving handle `handle` (between panels `handle` and `handle + 1`) by `delta` percent. The panel on
 * the growing side takes what the panels on the other side can give, nearest first, each down to its lowest size.
 * `threshold` is how far past half way to a collapsed size a panel must go to collapse: keys use 1.
 */
export function resizeAt(
  layout: readonly number[],
  panels: readonly PanelConstraints[],
  handle: number,
  delta: number,
  threshold = 0.5
): number[] {
  if (Math.abs(delta) < epsilon || handle < 0 || handle >= layout.length - 1)
    return [...layout]
  const forward = delta > 0
  const pivot = forward ? handle : handle + 1
  const shrinking = shrinkable(layout.length, handle, forward)
  const start = layout[pivot]
  const room = panels[pivot].max - start
  const capacity = sum(
    shrinking.map((index) => Math.max(0, layout[index] - lowest(panels[index])))
  )
  const asked = Math.min(Math.abs(delta), room, capacity)
  const wanted = settle(panels[pivot], start + asked, start, threshold) - start
  if (wanted <= epsilon) return [...layout]
  const next = [...layout]
  let given = 0
  for (const index of shrinking) {
    const remaining = wanted - given
    if (remaining <= epsilon) break
    const size = layout[index]
    const panel = panels[index]
    let settled = Math.min(
      size,
      settle(panel, size - remaining, size, threshold)
    )
    if (given + size - settled > room + epsilon)
      settled = Math.min(size, Math.max(panel.min, size - remaining))
    next[index] = settled
    given += size - settled
  }
  if (given <= epsilon || !allowed(panels[pivot], start + given))
    return [...layout]
  next[pivot] = start + given
  return next
}

/** The layout closest to giving panel `index` the size `target`, by moving either handle beside it. */
export function resizePanel(
  layout: readonly number[],
  panels: readonly PanelConstraints[],
  index: number,
  target: number,
  threshold = 0.5
): number[] {
  const delta = target - layout[index]
  const candidates: number[][] = []
  if (index < layout.length - 1)
    candidates.push(resizeAt(layout, panels, index, delta, threshold))
  if (index > 0)
    candidates.push(resizeAt(layout, panels, index - 1, -delta, threshold))
  let best = [...layout]
  for (const candidate of candidates)
    if (
      Math.abs(candidate[index] - target) <
      Math.abs(best[index] - target) - epsilon
    )
      best = candidate
  return best
}

/** Sizes that sum to 100 within every panel's limits, keeping `layout`'s proportions where it can. */
export function fitLayout(
  layout: readonly number[],
  panels: readonly PanelConstraints[]
): number[] {
  const total = sum(layout)
  const scale = total > epsilon && !sameSize(total, 100) ? 100 / total : 1
  const next = layout.map((size, index) =>
    settle(panels[index], size * scale, size * scale)
  )
  let left = 100 - sum(next)
  for (
    let index = 0;
    index < next.length && Math.abs(left) > epsilon;
    index++
  ) {
    const panel = panels[index]
    if (isCollapsed(panel, next[index])) continue
    const change =
      left > 0
        ? Math.min(left, panel.max - next[index])
        : Math.max(left, panel.min - next[index])
    next[index] += change
    left -= change
  }
  if (Math.abs(left) > epsilon && next.length) {
    let target = next.length - 1
    while (target >= 0 && !allowed(panels[target], next[target] + left))
      target--
    if (target < 0) {
      target = next.length - 1
      while (target >= 0 && isCollapsed(panels[target], next[target])) target--
    }
    next[target >= 0 ? target : next.length - 1] += left
  }
  return next
}

/** The first layout: each panel's `defaultSize`, with panels that have none sharing what's left equally. */
export function initialLayout(panels: readonly PanelConstraints[]): number[] {
  const given = panels.filter((panel) => panel.initial !== undefined)
  const left = Math.max(0, 100 - sum(given.map((panel) => panel.initial!)))
  const share =
    panels.length > given.length ? left / (panels.length - given.length) : 0
  return fitLayout(
    panels.map((panel) => panel.initial ?? share),
    panels
  )
}

export type ResizableKeyOptions = {
  /** @defaultValue "horizontal" */
  orientation?: "horizontal" | "vertical"
  direction?: "ltr" | "rtl"
  /** @defaultValue 1 */
  step?: number
  /** @defaultValue 10 */
  largeStep?: number
  shift?: boolean
}

/** The keys a handle takes: the arrows on its group's axis, Home, End and Enter. */
export function resizableKeys(
  orientation: "horizontal" | "vertical" = "horizontal"
) {
  return orientation === "vertical"
    ? (["ArrowUp", "ArrowDown", "Home", "End", "Enter"] as const)
    : (["ArrowLeft", "ArrowRight", "Home", "End", "Enter"] as const)
}

/** Sizes panels had before they collapsed, by index, so expanding puts them back. */
export type CollapsedSizes = Readonly<Record<number, number>>

/** Notes the size each panel had before `next` collapsed it. */
export function rememberCollapsed(
  previous: readonly number[],
  next: readonly number[],
  panels: readonly PanelConstraints[],
  remembered: CollapsedSizes
): CollapsedSizes {
  let result = remembered
  next.forEach((size, index) => {
    const panel = panels[index]
    if (
      !panel ||
      !isCollapsed(panel, size) ||
      isCollapsed(panel, previous[index])
    )
      return
    result = { ...result, [index]: previous[index] }
  })
  return result
}

/**
 * The layout after `key` on handle `handle`, or `undefined` when the handle doesn't take the key. The arrows on the
 * axis move it a step, or a large step with Shift (right-to-left swaps Left and Right on a horizontal group); Home and
 * End move it as far as the panel before it can shrink or grow; Enter collapses the collapsible panel beside it, the
 * one before it first, or expands it back to its size before collapsing. A key that can't move anything returns the
 * same layout.
 */
export function resizableKey(
  layout: readonly number[],
  panels: readonly PanelConstraints[],
  handle: number,
  key: string,
  remembered: CollapsedSizes,
  {
    orientation = "horizontal",
    direction = "ltr",
    step = 1,
    largeStep = 10,
    shift = false,
  }: ResizableKeyOptions = {}
): number[] | undefined {
  if (key === "Enter") {
    const target = panels[handle]?.collapsible
      ? handle
      : panels[handle + 1]?.collapsible
        ? handle + 1
        : null
    if (target === null) return [...layout]
    const panel = panels[target]
    if (isCollapsed(panel, layout[target])) {
      const size = Math.max(
        panel.min,
        remembered[target] ?? panel.initial ?? panel.min
      )
      const next = resizePanel(layout, panels, target, size, 1)
      return isCollapsed(panel, next[target]) ? [...layout] : next
    }
    const next = resizePanel(layout, panels, target, panel.collapsed, 1)
    return isCollapsed(panel, next[target]) ? next : [...layout]
  }
  let delta: number | undefined
  if (key === "Home") delta = lowest(panels[handle]) - layout[handle]
  else if (key === "End") delta = panels[handle].max - layout[handle]
  else {
    const size = shift ? largeStep : step
    const [back, forward] =
      orientation === "vertical"
        ? ["ArrowUp", "ArrowDown"]
        : direction === "rtl"
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"]
    if (key === forward) delta = size
    else if (key === back) delta = -size
  }
  if (delta === undefined) return undefined
  return resizeAt(layout, panels, handle, delta, 1)
}

/** Whether two layouts match. */
export const sameLayout = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((size, index) => sameSize(size, b[index]))
