/**
 * Keyboard cases for Calendar, measured on the web registry component with one month shown and weeks starting on
 * Monday unless a case says otherwise. 2026-03-10 is a Tuesday.
 */
import type { CalendarPickRules } from "./calendar-model"
import type { CalendarValue, ISODate, ISOMonth } from "./calendar.types"

export type CalendarKeyCase = Readonly<{
  name: string
  props: Readonly<
    Omit<CalendarPickRules, "unavailable"> & {
      unavailable?: readonly ISODate[]
      defaultValue?: CalendarValue
      /** @defaultValue 1 (Monday) */
      weekStartsOn?: number
    }
  >
  direction?: "ltr" | "rtl"
  /** The day that has focus first. The calendar opens on its month. */
  start: ISODate
  keys: readonly Readonly<{ key: string; shift?: boolean }>[]
  /** The day with focus at the end. */
  focused: ISODate
  /** Every `onValueChange` call, in order. */
  changes: readonly CalendarValue[]
  /** Every `onMonthChange` call, in order. */
  months: readonly ISOMonth[]
}>

export const caseWeekStart = (c: CalendarKeyCase) => c.props.weekStartsOn ?? 1

const k = (...keys: string[]) => keys.map((key) => ({ key }))

export const calendarKeyCases: readonly CalendarKeyCase[] = [
  {
    name: "Arrows move a day or a week",
    props: {},
    start: "2026-03-10",
    keys: k("ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"),
    focused: "2026-03-10",
    changes: [],
    months: [],
  },
  {
    name: "Home and End go to the ends of the week",
    props: {},
    start: "2026-03-11",
    keys: k("Home", "End"),
    focused: "2026-03-15",
    changes: [],
    months: [],
  },
  {
    name: "Home follows the first day of the week",
    props: { weekStartsOn: 0 },
    start: "2026-03-11",
    keys: k("Home"),
    focused: "2026-03-08",
    changes: [],
    months: [],
  },
  {
    name: "Page keys move a month, and a year with Shift, keeping the day where they can",
    props: {},
    start: "2026-01-31",
    keys: [
      { key: "PageDown" },
      { key: "PageDown", shift: true },
      { key: "PageUp" },
    ],
    focused: "2027-01-28",
    changes: [],
    months: ["2026-02", "2027-02", "2027-01"],
  },
  {
    name: "Moving past the month's edge shows the next month",
    props: {},
    start: "2026-03-30",
    keys: k("ArrowDown", "ArrowUp"),
    focused: "2026-03-30",
    changes: [],
    months: ["2026-04", "2026-03"],
  },
  {
    name: "Right-to-left swaps Left and Right",
    props: {},
    direction: "rtl",
    start: "2026-03-10",
    keys: k("ArrowRight", "ArrowRight", "ArrowLeft"),
    focused: "2026-03-09",
    changes: [],
    months: [],
  },
  {
    name: "Focus stops at min and max",
    props: { min: "2026-03-05", max: "2026-03-20" },
    start: "2026-03-10",
    keys: [
      { key: "ArrowUp" },
      { key: "PageDown" },
      { key: "PageUp", shift: true },
    ],
    focused: "2026-03-05",
    changes: [],
    months: [],
  },
  {
    name: "Enter and Space pick the focused date",
    props: {},
    start: "2026-03-10",
    keys: k("Enter", "ArrowRight", " "),
    focused: "2026-03-11",
    changes: ["2026-03-10", "2026-03-11"],
    months: [],
  },
  {
    name: "Picking the selected date again changes nothing",
    props: { defaultValue: "2026-03-10" },
    start: "2026-03-10",
    keys: k("Enter"),
    focused: "2026-03-10",
    changes: [],
    months: [],
  },
  {
    name: "A deselectable calendar clears the selected date",
    props: { defaultValue: "2026-03-10", deselectable: true },
    start: "2026-03-10",
    keys: k("Enter", "Enter"),
    focused: "2026-03-10",
    changes: [null, "2026-03-10"],
    months: [],
  },
  {
    name: "An unavailable date takes focus but can't be picked",
    props: { unavailable: ["2026-03-11"] },
    start: "2026-03-10",
    keys: k("ArrowRight", "Enter", "ArrowRight", "Enter"),
    focused: "2026-03-12",
    changes: ["2026-03-12"],
    months: [],
  },
  {
    name: "A read-only calendar moves focus but picks nothing",
    props: { readOnly: true },
    start: "2026-03-10",
    keys: k("ArrowRight", "Enter"),
    focused: "2026-03-11",
    changes: [],
    months: [],
  },
  {
    name: "Multiple mode adds and removes dates, sorted",
    props: { mode: "multiple", defaultValue: ["2026-03-05"] },
    start: "2026-03-10",
    keys: k("Enter", "ArrowLeft", " ", "ArrowRight", "Enter"),
    focused: "2026-03-10",
    changes: [
      ["2026-03-05", "2026-03-10"],
      ["2026-03-05", "2026-03-09", "2026-03-10"],
      ["2026-03-05", "2026-03-09"],
    ],
    months: [],
  },
  {
    name: "Range mode starts a range, then ends it, the earlier date first",
    props: { mode: "range" },
    start: "2026-03-12",
    keys: k("Enter", "ArrowLeft", "ArrowLeft", "Enter"),
    focused: "2026-03-10",
    changes: [["2026-03-10", "2026-03-12"]],
    months: [],
  },
  {
    name: "A range can start and end on the same day",
    props: { mode: "range" },
    start: "2026-03-12",
    keys: k("Enter", "Enter"),
    focused: "2026-03-12",
    changes: [["2026-03-12", "2026-03-12"]],
    months: [],
  },
  {
    name: "A range can't cross an unavailable date, so the start stays",
    props: { mode: "range", unavailable: ["2026-03-14"] },
    start: "2026-03-12",
    keys: k(
      "Enter",
      "ArrowRight",
      "ArrowRight",
      "ArrowRight",
      "Enter",
      "ArrowLeft",
      "ArrowLeft",
      "Enter"
    ),
    focused: "2026-03-13",
    changes: [["2026-03-12", "2026-03-13"]],
    months: [],
  },
  {
    name: "A range longer than maxDays is refused",
    props: { mode: "range", maxDays: 3 },
    start: "2026-03-10",
    keys: k(
      "Enter",
      "ArrowRight",
      "ArrowRight",
      "ArrowRight",
      "Enter",
      "ArrowLeft",
      "Enter"
    ),
    focused: "2026-03-12",
    changes: [["2026-03-10", "2026-03-12"]],
    months: [],
  },
  {
    name: "Escape forgets a range start",
    props: { mode: "range" },
    start: "2026-03-10",
    keys: k("Enter", "ArrowRight", "Escape", "Enter", "ArrowRight", "Enter"),
    focused: "2026-03-12",
    changes: [["2026-03-11", "2026-03-12"]],
    months: [],
  },
]
