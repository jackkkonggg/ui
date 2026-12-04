"use client"

import { Code } from "@phosphor-icons/react/dist/ssr/Code"
import { Eye } from "@phosphor-icons/react/dist/ssr/Eye"
import type { ReactNode } from "react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/vega/ui/tabs"

export function ComponentPreviewTabs({ component, source, title }: { component: ReactNode; source: ReactNode; title: string }) {
  return (
    <div data-slot="component-preview" data-not-typeset className="docs-example">
      <Tabs defaultValue="preview" className="docs-example-tabs">
        <TabsList aria-label={`${title} example`} className="docs-example-switcher">
          <TabsTab value="preview"><Eye aria-hidden /> Preview</TabsTab>
          <TabsTab value="code"><Code aria-hidden /> Code</TabsTab>
        </TabsList>
        <TabsPanel value="preview" className="docs-example-panel">
          <div className="docs-preview-stage">{component}</div>
        </TabsPanel>
        <TabsPanel value="code" className="docs-example-panel">{source}</TabsPanel>
      </Tabs>
    </div>
  )
}
