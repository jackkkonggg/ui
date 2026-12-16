import {
  calendarKey,
  escapeCalendar,
  monthOf,
  pickDate,
  type CalendarPickRules,
} from "./calendar-model"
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

/** Replays a case through the model. */
export function replayCalendarCase(c: CalendarKeyCase): {
  focused: ISODate
  changes: CalendarValue[]
  months: ISOMonth[]
} {
  const rules: CalendarPickRules = { ...c.props }
  let selection = {
    value: c.props.defaultValue ?? (c.props.mode === "multiple" ? [] : null),
    anchor: null as ISODate | null,
  }
  let focused = c.start
  let month = monthOf(c.start)
  const changes: CalendarValue[] = []
  const months: ISOMonth[] = []
  for (const { key, shift } of c.keys) {
    if (key === "Enter" || key === " ") {
      const picked = pickDate(selection, focused, rules)
      selection = {
        anchor: picked.anchor,
        value: picked.value === undefined ? selection.value : picked.value,
      }
      if (picked.value !== undefined) changes.push(picked.value)
      continue
    }
    if (key === "Escape") {
      if (escapeCalendar(selection)) selection = { ...selection, anchor: null }
      continue
    }
    const next = calendarKey(focused, key, {
      shift,
      direction: c.direction,
      weekStartsOn: caseWeekStart(c),
      min: c.props.min,
      max: c.props.max,
    })
    if (next === undefined || next === focused) continue
    focused = next
    if (monthOf(focused) !== month) {
      month = monthOf(focused)
      months.push(month)
    }
  }
  return { focused, changes, months }
}
