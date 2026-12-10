// @vitest-environment jsdom

import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { Tabs, TabsList, TabsTrigger } from "./bases/ui-sdk/ui/tabs"

it.each(["default", "line"] as const)(
  "renders one shared %s indicator and marks the selected tab before hydration",
  (variant) => {
    const container = document.createElement("div")
    container.innerHTML = renderToStaticMarkup(
      <Tabs defaultValue="reports">
        <TabsList variant={variant}>
          {() => (
            <>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </>
          )}
        </TabsList>
      </Tabs>
    )

    const list = container.querySelector('[role="tablist"]')!
    expect(
      list.querySelectorAll(':scope > [data-slot="tabs-indicator"]')
    ).toHaveLength(1)
    expect(list.querySelector('[aria-selected="true"]')?.textContent).toBe(
      "Reports"
    )
  }
)
