/**
 * Calendar date maths, keys and picking, restated from web ui-sdk (`foundation/date/plain-date` and
 * `components/calendar/calendar-model`), which keeps the keyboard and picking rules internal. The date helpers are
 * checked against ui-sdk's public `@ui-sdk/core/date` in the model tests; the contract cases check the rest against
 * the real web component.
 */
import type {
  CalendarMode,
  CalendarValue,
  DateMatcher,
  ISODate,
  ISOMonth,
} from "./calendar.types"

const MS_PER_DAY = 86_400_000

const pad = (value: number, length = 2) => String(value).padStart(length, "0")

function toTime(date: ISODate) {
  const [year, month, day] = date.split("-").map(Number)
  const at = new Date(0)
  at.setUTCFullYear(year, month - 1, day)
  return at.getTime()
}

const FIRST = "0001-01-01"
const LAST = "9999-12-31"

/** The ISO date of a UTC time, kept between years 1 and 9999. */
function fromTime(time: number): ISODate {
  const at = new Date(time)
  const year = at.getUTCFullYear()
  if (year < 1) return FIRST
  if (year > 9999) return LAST
  return `${pad(year, 4)}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`
}

/** The number of days in a month, from 1 to 12. */
export function daysInMonth(year: number, month: number) {
  if (month < 1 || month > 12) return 0
  const at = new Date(0)
  at.setUTCFullYear(year, month, 0)
  return at.getUTCDate()
}

/** The date `days` days later, or earlier when negative, kept between years 1 and 9999. */
export function addDays(date: ISODate, days: number): ISODate {
  return fromTime(toTime(date) + days * MS_PER_DAY)
}

/** The date `months` later, keeping the day where it can: January 31 plus a month is the last day of February. */
export function addMonths(date: ISODate, months: number): ISODate {
  const [year, month, day] = date.split("-").map(Number)
  const index = year * 12 + month - 1 + months
  const nextYear = Math.floor(index / 12)
  const nextMonth = index - nextYear * 12 + 1
  if (nextYear < 1) return FIRST
  if (nextYear > 9999) return LAST
  return `${pad(nextYear, 4)}-${pad(nextMonth)}-${pad(Math.min(day, daysInMonth(nextYear, nextMonth)))}`
}

/** The date `years` later: February 29 becomes February 28 in a common year. */
export const addYears = (date: ISODate, years: number) =>
  addMonths(date, years * 12)

/** 0 for Sunday to 6 for Saturday. */
export const weekday = (date: ISODate) => new Date(toTime(date)).getUTCDay()

export const startOfWeek = (date: ISODate, weekStartsOn = 0) =>
  addDays(date, -((weekday(date) - weekStartsOn + 7) % 7))

export const endOfWeek = (date: ISODate, weekStartsOn = 0) =>
  addDays(startOfWeek(date, weekStartsOn), 6)

/** Days from `from` to `to`: positive when `to` is later. */
export const daysBetween = (from: ISODate, to: ISODate) =>
  Math.round((toTime(to) - toTime(from)) / MS_PER_DAY)

/** `date`, moved onto `min` or `max` when it's outside them. */
export function clampDate(date: ISODate, min?: ISODate, max?: ISODate) {
  if (min && date < min) return min
  if (max && date > max) return max
  return date
}

export const monthOf = (date: ISODate): ISOMonth => date.slice(0, 7)

/** Whether `date` is one of the dates `matchers` name. */
export function matchesDate(
  date: ISODate,
  matchers: DateMatcher | readonly DateMatcher[] | undefined
): boolean {
  if (!matchers) return false
  const list = (
    Array.isArray(matchers) ? matchers : [matchers]
  ) as DateMatcher[]
  return list.some((matcher) => {
    if (typeof matcher === "string") return date === matcher
    if (typeof matcher === "function") return matcher(date)
    if ("from" in matcher) return date >= matcher.from && date <= matcher.to
    if ("weekday" in matcher) return matcher.weekday.includes(weekday(date))
    if ("before" in matcher) return date < matcher.before
    return date > matcher.after
  })
}

export type CalendarKeyOptions = {
  shift?: boolean
  direction?: "ltr" | "rtl"
  /** @defaultValue 0 */
  weekStartsOn?: number
  min?: ISODate
  max?: ISODate
}

/** The keys the day grid handles: the four arrows, Home, End, PageUp and PageDown. */
export const calendarKeys = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
  "PageUp",
  "PageDown",
] as const

/**
 * Where focus goes from `from` on `key`, kept within `min` and `max`, or `undefined` when the grid doesn't handle the
 * key. Arrows move a day or a week (right-to-left swaps Left and Right), Home and End go to the week's ends, PageUp
 * and PageDown move a month, or a year with Shift. Unavailable dates take focus too.
 */
export function calendarKey(
  from: ISODate,
  key: string,
  {
    shift = false,
    direction = "ltr",
    weekStartsOn = 0,
    min,
    max,
  }: CalendarKeyOptions = {}
): ISODate | undefined {
  const back = direction === "rtl" ? 1 : -1
  let to: ISODate | undefined
  if (key === "ArrowLeft") to = addDays(from, back)
  else if (key === "ArrowRight") to = addDays(from, -back)
  else if (key === "ArrowUp") to = addDays(from, -7)
  else if (key === "ArrowDown") to = addDays(from, 7)
  else if (key === "Home") to = startOfWeek(from, weekStartsOn)
  else if (key === "End") to = endOfWeek(from, weekStartsOn)
  else if (key === "PageUp")
    to = shift ? addYears(from, -1) : addMonths(from, -1)
  else if (key === "PageDown")
    to = shift ? addYears(from, 1) : addMonths(from, 1)
  return to === undefined ? undefined : clampDate(to, min, max)
}

export type CalendarPickRules = {
  mode?: CalendarMode
  min?: ISODate
  max?: ISODate
  unavailable?: DateMatcher | readonly DateMatcher[]
  disabled?: boolean
  readOnly?: boolean
  deselectable?: boolean
  minDays?: number
  maxDays?: number
}

/** Whether a date can't be picked: outside `min` and `max`, or unavailable. */
export const blockedDate = (date: ISODate, rules: CalendarPickRules) =>
  (rules.min !== undefined && date < rules.min) ||
  (rules.max !== undefined && date > rules.max) ||
  matchesDate(date, rules.unavailable)

/** Whether `start` to `end` is a range the rules allow. Lengths count both ends: a day to itself is 1. */
export function isAllowedRange(
  start: ISODate,
  end: ISODate,
  rules: CalendarPickRules
) {
  const length = daysBetween(start, end) + 1
  if (rules.minDays !== undefined && length < rules.minDays) return false
  if (rules.maxDays !== undefined && length > rules.maxDays) return false
  for (let date = start; date <= end; date = addDays(date, 1))
    if (matchesDate(date, rules.unavailable)) return false
  return true
}

/** A calendar's selection state: its value and, in range mode, the start a range is waiting on. */
export type CalendarSelection = {
  value: CalendarValue
  anchor: ISODate | null
}

/**
 * What a press, Enter or Space on `date` does. A single date replaces the value, or clears it when `deselectable`;
 * multiple mode adds or removes the date; range mode starts a range, then ends it with any date the rules allow, the
 * earlier date becoming the start. `value` is the new value, or `undefined` when it doesn't change.
 */
export function pickDate(
  selection: CalendarSelection,
  date: ISODate,
  rules: CalendarPickRules
): { value?: CalendarValue; anchor: ISODate | null } {
  const { value, anchor } = selection
  if (rules.disabled || rules.readOnly || blockedDate(date, rules))
    return { anchor }
  const mode = rules.mode ?? "single"
  if (mode === "multiple") {
    const dates = (value as ISODate[] | null) ?? []
    return {
      anchor,
      value: dates.includes(date)
        ? dates.filter((selected) => selected !== date)
        : [...dates, date].sort(),
    }
  }
  if (mode === "range") {
    if (anchor === null) return { anchor: date }
    const range: [ISODate, ISODate] =
      date < anchor ? [date, anchor] : [anchor, date]
    return isAllowedRange(range[0], range[1], rules)
      ? { anchor: null, value: range }
      : { anchor }
  }
  if (rules.deselectable && value === date) return { anchor, value: null }
  return value === date ? { anchor } : { anchor, value: date }
}

/** Escape forgets a range start that hasn't been ended. Returns whether it did anything. */
export const escapeCalendar = (selection: CalendarSelection) =>
  selection.anchor !== null
