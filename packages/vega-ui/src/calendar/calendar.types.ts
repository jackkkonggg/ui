/**
 * Calendar's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/calendar.tsx`) is one component that draws its own
 * grid of days. Hosts accept at least these props with these meanings and may add platform props, but never rename or
 * reinterpret them. Dates are ISO strings, `YYYY-MM-DD`; months are `YYYY-MM`.
 */

/** A calendar date as `YYYY-MM-DD`, like `"2026-10-16"`. */
export type ISODate = string
/** A month as `YYYY-MM`, like `"2026-10"`. */
export type ISOMonth = string

/** How many dates the calendar selects: one, any number, or a range from a start to an end. */
export type CalendarMode = "single" | "multiple" | "range"

/** The value for each mode: a date, a sorted list of dates, or `[start, end]`. `null` when nothing is selected. */
export type CalendarValue<Mode extends CalendarMode = CalendarMode> =
  Mode extends "multiple"
    ? ISODate[]
    : Mode extends "range"
      ? [ISODate, ISODate] | null
      : ISODate | null

/**
 * Dates nobody can pick: a date, the dates `from` to `to` inclusive, weekdays (0 is Sunday), everything `before` or
 * `after` a date, or a function. They still take keyboard focus.
 */
export type DateMatcher =
  | ISODate
  | { from: ISODate; to: ISODate }
  | { weekday: readonly number[] }
  | { before: ISODate }
  | { after: ISODate }
  | ((date: ISODate) => boolean)

export type CalendarProps = {
  /** @defaultValue "single" */
  mode?: CalendarMode
  value?: CalendarValue
  defaultValue?: CalendarValue
  /** Runs when a press, Enter or Space changes the value, with the whole value. */
  onValueChange?: (value: CalendarValue) => void
  /** The first month shown. */
  month?: ISOMonth
  defaultMonth?: ISOMonth
  /** Runs when the shown month changes, including when keyboard focus moves into another month. */
  onMonthChange?: (month: ISOMonth) => void
  /** The earliest date that can take focus or be picked. */
  min?: ISODate
  /** The latest date that can take focus or be picked. */
  max?: ISODate
  unavailable?: DateMatcher | readonly DateMatcher[]
  /** No day takes focus or can be picked. */
  disabled?: boolean
  /** Days take focus, but nothing can be picked. */
  readOnly?: boolean
  /** In single mode, picking the selected date clears it. */
  deselectable?: boolean
  /** In range mode, the fewest days a range may span, counting both ends. */
  minDays?: number
  /** In range mode, the most days a range may span, counting both ends. */
  maxDays?: number
  /** 0 for Sunday to 6 for Saturday. @defaultValue the locale's first day of the week */
  weekStartsOn?: number
  locale?: string
  /** How many months to show side by side. @defaultValue 1 */
  months?: number
  /** Always show six weeks, so the height doesn't change between months. */
  fixedWeeks?: boolean
  /** @defaultValue true */
  showOutsideDays?: boolean
}
