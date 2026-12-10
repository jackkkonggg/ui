import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Calendar } from "./bases/ui-sdk/ui/calendar"

describe("the ui-sdk calendar", () => {
  it("keeps custom day content inside the selectable cell and week numbers in row headers", () => {
    const calendar = renderToStaticMarkup(
      createElement(Calendar, {
        defaultValue: "2026-01-14",
        locale: "en-US",
        weekStartsOn: 0,
        renderDay: ({ date, label }) =>
          date === "2026-01-14" ? label + " $100" : label,
        renderWeekNumber: (start) => "Week of " + start,
      })
    )

    expect(calendar).toContain("14 $100")
    expect(calendar).toContain('aria-selected="true"')
    expect(calendar).toMatch(/<th scope="row"[^>]*>Week of 2025-12-28<\/th>/)
    expect(calendar).toContain("Week of 2026-01-11")
  })

  it.each(["ar", "he"])(
    "renders complete localized weekday names for %s",
    (locale) => {
      const calendar = renderToStaticMarkup(
        createElement(Calendar, {
          defaultMonth: "2026-01",
          locale,
          weekStartsOn: 0,
        })
      )
      const weekday = new Intl.DateTimeFormat(locale, {
        weekday: "short",
        timeZone: "UTC",
      })
      for (let day = 4; day <= 10; day++) {
        const label = weekday.format(new Date(Date.UTC(2026, 0, day)))
        expect(calendar).toContain(">" + label + "</th>")
      }
    }
  )

  it("retains a named grid for each month and hides duplicate days across the boundary", () => {
    const calendar = renderToStaticMarkup(
      createElement(Calendar, {
        defaultMonth: "2026-01",
        locale: "en-US",
        months: 2,
        captionLayout: "dropdown",
      })
    )

    expect(calendar).not.toMatch(/<select[\s>]/)
    expect(calendar).toMatch(/<button[^>]+aria-label="Month"[^>]*>/)
    expect(calendar).toMatch(/<button[^>]+aria-label="Year"[^>]*>/)
    expect(calendar).toContain('aria-label="January 2026"')
    expect(calendar).toContain('aria-label="February 2026"')
    expect(
      calendar.match(/aria-label="Sunday, February 1, 2026"/g)
    ).toHaveLength(1)
  })
})
