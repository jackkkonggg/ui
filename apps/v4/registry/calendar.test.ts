import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

describe("DayPicker calendar", () => {
  it("installs the same v10 month grid as the preview", () => {
    const source = readFileSync(
      new URL("./bases/ui-sdk/ui/calendar-day-picker.tsx", import.meta.url),
      "utf8"
    )
    const installed = JSON.parse(
      readFileSync(
        new URL("../public/r/vega/calendar-day-picker.json", import.meta.url),
        "utf8"
      )
    ).files[0].content
    for (const content of [source, installed]) {
      expect(content).toContain("defaultClassNames.month_grid")
      expect(content).not.toContain('table: "w-full border-collapse"')
    }
  })
})
