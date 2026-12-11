import {
  addDays,
  daysBetween,
  firstDayOfWeek,
  startOfWeek,
} from "@ui-sdk/core/date"
import { getWeekStartByLocale, getWeekStartByRegion } from "weekstart"

const weekdayCodes = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]

export function calendarWeekStart(locale?: string, explicit?: number) {
  if (explicit !== undefined) return explicit
  if (typeof Intl.Locale === "function") return firstDayOfWeek(locale)
  // Hermes formats locale dates but may omit Intl.Locale and its week data.
  const value = locale ?? new Intl.DateTimeFormat().resolvedOptions().locale
  const tag = (Intl.getCanonicalLocales?.(value)[0] ?? value).toLowerCase()
  const unicode =
    tag.split("-x-", 1)[0].match(/-u((?:-[a-z0-9]{2,8})+)/)?.[1] ?? ""
  const day = weekdayCodes.indexOf(
    unicode.match(/-fw-([a-z]{3})(?:-|$)/)?.[1] ?? ""
  )
  if (day !== -1) return day
  const base = tag.split(/-[a-z0-9]-/, 1)[0]
  const region =
    unicode.match(/-rg-([a-z]{2}|[0-9]{3})zzzz(?:-|$)/)?.[1] ??
    base.match(/-([a-z]{2}|[0-9]{3})(?:-|$)/)?.[1]
  // weekstart 2 predates the CLDR week data for the UAE and Iceland.
  if (region === "ae") return 1
  if (region === "is" || (!region && base.split("-")[0] === "is")) return 0
  return region ? getWeekStartByRegion(region) : getWeekStartByLocale(base)
}

// The Persian example uses Solar Hijri month boundaries with ISO selection values.
const persianDay = () =>
  new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
    day: "numeric",
    timeZone: "UTC",
  })
export function persianMonth(date: string, weekStart: number) {
  const formatter = persianDay()
  const day = (s: string) =>
    Number(formatter.format(new Date(s + "T12:00:00Z")))
  const start = addDays(date, 1 - day(date)),
    past = addDays(start, 32)
  const next = addDays(past, 1 - day(past))
  const prevEnd = addDays(start, -1),
    previous = addDays(prevEnd, 1 - day(prevEnd))
  const gridStart = startOfWeek(start, weekStart)
  const weeks = Array.from(
    { length: Math.ceil(daysBetween(gridStart, next) / 7) },
    (_, i) => Array.from({ length: 7 }, (_, j) => addDays(gridStart, i * 7 + j))
  )
  return { start, next, previous, weeks }
}
