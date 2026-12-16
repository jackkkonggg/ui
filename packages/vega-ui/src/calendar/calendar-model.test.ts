import * as uiSdk from "@ui-sdk/core/date"
import { describe, expect, it } from "vitest"

import { replayCalendarCase } from "./calendar-cases"
import { calendarKeyCases } from "./calendar-contract-cases"
import {
  addDays,
  addMonths,
  addYears,
  calendarKey,
  clampDate,
  daysBetween,
  daysInMonth,
  endOfWeek,
  matchesDate,
  pickDate,
  startOfWeek,
  weekday,
} from "./calendar-model"

describe("the Calendar model meets its keyboard contract", () => {
  it.each(calendarKeyCases)("$name", (c) => {
    expect(replayCalendarCase(c)).toEqual({
      focused: c.focused,
      changes: c.changes,
      months: c.months,
    })
  })
})

describe("calendar date maths matches ui-sdk's", () => {
  const dates = [
    "0001-01-01",
    "0001-01-15",
    "1999-12-31",
    "2000-02-29",
    "2024-01-31",
    "2026-03-10",
    "2026-12-31",
    "9999-12-20",
  ]
  const steps = [-400, -31, -7, -1, 0, 1, 7, 13, 366]

  it.each(dates)("adds days, months and years like ui-sdk from %s", (date) => {
    for (const n of steps) {
      expect(addDays(date, n)).toBe(uiSdk.addDays(date, n))
      expect(addMonths(date, n)).toBe(uiSdk.addMonths(date, n))
      expect(addYears(date, n % 20)).toBe(uiSdk.addYears(date, n % 20))
    }
  })

  it.each(dates)("finds weeks like ui-sdk for %s", (date) => {
    expect(weekday(date)).toBe(uiSdk.weekday(date))
    for (let start = 0; start < 7; start++) {
      expect(startOfWeek(date, start)).toBe(uiSdk.startOfWeek(date, start))
      expect(endOfWeek(date, start)).toBe(uiSdk.endOfWeek(date, start))
    }
  })

  it("counts days and clamps like ui-sdk", () => {
    expect(daysBetween("2026-03-10", "2027-03-10")).toBe(
      uiSdk.daysBetween("2026-03-10", "2027-03-10")
    )
    expect(daysInMonth(2024, 2)).toBe(uiSdk.daysInMonth(2024, 2))
    expect(daysInMonth(2026, 13)).toBe(uiSdk.daysInMonth(2026, 13))
    expect(clampDate("2026-01-01", "2026-02-01")).toBe(
      uiSdk.clampDate("2026-01-01", "2026-02-01")
    )
  })
})

describe("calendarKey", () => {
  it("ignores keys the grid doesn't handle", () => {
    expect(calendarKey("2026-03-10", "Tab")).toBeUndefined()
  })
})

describe("matchesDate", () => {
  it("reads every kind of matcher", () => {
    expect(
      matchesDate("2026-03-10", { from: "2026-03-01", to: "2026-03-10" })
    ).toBe(true)
    expect(matchesDate("2026-03-14", { weekday: [0, 6] })).toBe(true)
    expect(matchesDate("2026-03-10", { before: "2026-03-10" })).toBe(false)
    expect(matchesDate("2026-03-11", { after: "2026-03-10" })).toBe(true)
    expect(matchesDate("2026-03-10", [(d) => d.endsWith("10")])).toBe(true)
  })
})

describe("pickDate", () => {
  it("picks nothing when disabled or past max", () => {
    const selection = { value: null, anchor: null }
    expect(pickDate(selection, "2026-03-10", { disabled: true })).toEqual({
      anchor: null,
    })
    expect(pickDate(selection, "2026-03-10", { max: "2026-03-09" })).toEqual({
      anchor: null,
    })
  })

  it("refuses a range shorter than minDays", () => {
    expect(
      pickDate({ value: null, anchor: "2026-03-10" }, "2026-03-11", {
        mode: "range",
        minDays: 3,
      })
    ).toEqual({ anchor: "2026-03-10" })
  })
})
