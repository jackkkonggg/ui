// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import {
  caseWeekStart,
  type CalendarProps,
  type CalendarValue,
} from "@jackkkonggg/vega-ui/calendar"
import { calendarKeyCases } from "@jackkkonggg/vega-ui/calendar/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import { describe, expect, it } from "vitest"

import { Calendar } from "./bases/ui-sdk/ui/calendar"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebCalendarMeetsContract = Expect<
  Conforms<Props<typeof Calendar>, CalendarProps>
>

installContractHarness()

describe("web Calendar meets the Calendar keyboard contract", () => {
  it.each(calendarKeyCases)("$name", async (c) => {
    const changes: CalendarValue[] = []
    const months: string[] = []
    const host = await mountOnWeb(
      <Calendar
        {...c.props}
        weekStartsOn={caseWeekStart(c)}
        defaultMonth={c.start.slice(0, 7)}
        onValueChange={(value) => changes.push(value)}
        onMonthChange={(month) => months.push(month)}
      />,
      c.direction
    )
    const day = host.querySelector<HTMLElement>(`[data-value="${c.start}"]`)!
    await act(async () => day.focus())
    for (const { key, shift } of c.keys) await pressKeyOnWeb(key, { shift })
    expect({
      focused: document.activeElement?.getAttribute("data-value"),
      changes,
      months,
    }).toEqual({ focused: c.focused, changes: c.changes, months: c.months })
  })
})
