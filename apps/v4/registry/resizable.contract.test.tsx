// @vitest-environment jsdom

import * as React from "react"
import { act } from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  ResizableHandleProps,
  ResizablePanelGroupProps,
  ResizablePanelProps,
} from "@jackkkonggg/vega-ui/resizable"
import { resizableKeyCases } from "@jackkkonggg/vega-ui/resizable/contract-cases"
import { describe, expect, it } from "vitest"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "./bases/ui-sdk/ui/resizable"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebResizableMeetsContract = [
  Expect<Conforms<Props<typeof ResizablePanelGroup>, ResizablePanelGroupProps>>,
  Expect<Conforms<Props<typeof ResizablePanel>, ResizablePanelProps>>,
  Expect<Conforms<Props<typeof ResizableHandle>, ResizableHandleProps>>,
]

installContractHarness()

describe("web Resizable meets the Resizable keyboard contract", () => {
  it.each(resizableKeyCases)("$name", async (c) => {
    const changes: number[][] = []
    const commits: number[][] = []
    const host = await mountOnWeb(
      <ResizablePanelGroup
        {...c.props}
        onLayoutChange={(layout) => changes.push(layout)}
        onLayoutCommit={(layout) => commits.push(layout)}
      >
        {c.panels.map((panel, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <ResizableHandle aria-label={`handle ${index - 1}`} />
            )}
            <ResizablePanel {...panel}>{`panel ${index}`}</ResizablePanel>
          </React.Fragment>
        ))}
      </ResizablePanelGroup>,
      c.direction
    )
    const handle = host.querySelector<HTMLElement>(
      `[aria-label="handle ${c.handle ?? 0}"]`
    )!
    // A disabled handle leaves the tab order, so a browser sends it no keys. The keys go to it
    // directly anyway, so the case proves the control ignores them rather than that jsdom dropped them.
    await act(async () => handle.focus())
    for (const { key, shift } of c.keys)
      await pressKeyOnWeb(key, { shift, target: handle })
    expect({ changes, commits }).toEqual({
      changes: c.changes,
      commits: c.commits,
    })
  })
})
