import { describe, expect, it } from "vitest"

import {
  resizableKeyCases,
  type ResizableKeyCase,
} from "./resizable-contract-cases"
import {
  fitLayout,
  initialLayout,
  panelConstraints,
  rememberCollapsed,
  resizableKey,
  sameLayout,
  type CollapsedSizes,
} from "./resizable-model"

/** Replays a case through the model. */
function replayResizableCase(c: ResizableKeyCase): {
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

describe("the Resizable model meets its keyboard contract", () => {
  it.each(resizableKeyCases)("$name", (c) => {
    expect(replayResizableCase(c)).toEqual({
      changes: c.changes,
      commits: c.commits,
    })
  })
})

describe("fitLayout", () => {
  it("scales a layout to 100 within each panel's limits", () => {
    const panels = [panelConstraints({ maxSize: 40 }), panelConstraints({})]
    expect(fitLayout([1, 1], panels)).toEqual([40, 60])
  })
})

describe("resizableKey", () => {
  it("ignores keys a handle doesn't take", () => {
    const panels = [panelConstraints({}), panelConstraints({})]
    expect(resizableKey([50, 50], panels, 0, "PageUp", {})).toBeUndefined()
  })
})
