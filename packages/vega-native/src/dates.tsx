import React, {
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { controlHeights } from "@jackkkonggg/vega-tokens"
import {
  blockedDate,
  calendarKey,
  calendarKeys,
  escapeCalendar,
  pickDate,
  type CalendarMode,
  type CalendarPickRules,
  type CalendarProps as CalendarContract,
  type CalendarValue,
  type ISODate,
} from "@jackkkonggg/vega-ui/calendar"
import {
  addMonths,
  clampDate,
  formatDate,
  monthGrid,
  toISODate,
  weekdayNames,
} from "@ui-sdk/core/date"
import { Platform, StyleSheet, View } from "react-native"

import { Action } from "./action"
import { calendarWeekStart, persianMonth } from "./calendar-month"
import { useControllableState } from "./controllable"
import { Button, controlHeight } from "./controls"
import { useDirection } from "./direction"
import { useFieldControl } from "./field"
import { focusControl } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps, pressFocuses } from "./keys"
import { MorphIcon } from "./morph-icon"
import { Overlay } from "./overlay"
import { useControlRadii } from "./radius"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"

// Date-fns-jalali's short Persian weekday labels, localized as in the web calendar.
const persianShortWeekdays = ["۱ش", "۲ش", "۳ش", "۴ش", "۵ش", "ج", "ش"]

const desktop = Platform.OS === "macos"
const styles = StyleSheet.create({
  calendar: {
    width: "100%",
    maxWidth: desktop ? 256 : 340,
    alignSelf: "center",
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  week: { flexDirection: "row" },
  weekday: { flex: 1, alignItems: "center" },
  day: {
    flex: 1,
    minHeight: controlHeight(controlHeights.sm),
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: "center",
  },
})

/**
 * The shared Calendar contract (`@jackkkonggg/vega-ui/calendar`), plus native extras for the gallery's layouts:
 * `daySize`, `renderWeekNumber`, `dayDetail`, a Persian `calendarSystem`, a dropdown caption, and `autoFocus`.
 * Direction comes from the nearest `Direction`, as on web.
 */
type CalendarExtras = {
  autoFocus?: boolean
  daySize?: number
  renderWeekNumber?: (start: ISODate) => string | number
  dayDetail?: (date: ISODate) => string
  calendarSystem?: "gregory" | "persian"
  captionLayout?: "label" | "dropdown"
}
/** Calendar's props for one mode, so a single calendar's callbacks take a date rather than every mode's value. */
export type CalendarModeProps<Mode extends CalendarMode> = Omit<
  CalendarContract,
  "mode" | "value" | "defaultValue" | "onValueChange"
> &
  (Mode extends "single" ? { mode?: Mode } : { mode: Mode }) & {
    value?: CalendarValue<Mode>
    defaultValue?: CalendarValue<Mode>
    onValueChange?: (value: CalendarValue<Mode>) => void
  } & CalendarExtras
/** Calendar's props for a mode chosen at run time, as the contract states them. */
export type CalendarProps = CalendarContract & CalendarExtras

/** Told about every pick, including one that leaves the value as it was, so a picker can close as web's does. */
const PickListener = createContext<
  ((value: CalendarValue, complete: boolean) => void) | null
>(null)

const monthIndex = (date: ISODate) =>
  Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7))
const firstSelected = (value: CalendarValue | undefined) =>
  typeof value === "string" ? value : value?.[0]

export function Calendar(props: CalendarModeProps<"single">): React.ReactNode
export function Calendar(props: CalendarModeProps<"multiple">): React.ReactNode
export function Calendar(props: CalendarModeProps<"range">): React.ReactNode
export function Calendar(props: CalendarProps): React.ReactNode
export function Calendar(props: AnyCalendarProps) {
  return <CalendarGrid {...(props as CalendarProps)} />
}
type AnyCalendarProps =
  | CalendarProps
  | CalendarModeProps<"single">
  | CalendarModeProps<"multiple">
  | CalendarModeProps<"range">

function CalendarGrid({
  mode = "single",
  value: valueProp,
  defaultValue,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  unavailable,
  disabled = false,
  readOnly = false,
  deselectable = false,
  minDays,
  maxDays,
  weekStartsOn,
  locale,
  months: requestedMonths = 1,
  fixedWeeks = false,
  showOutsideDays = true,
  autoFocus = false,
  daySize,
  renderWeekNumber,
  dayDetail,
  calendarSystem = "gregory",
  captionLayout = "label",
}: CalendarProps) {
  const radii = useControlRadii()
  const palette = usePalette()
  const direction = useDirection()
  const onPick = use(PickListener)
  const today = toISODate(new Date())!
  const [value, setValue] = useControllableState<CalendarValue>(
    valueProp,
    defaultValue ?? (mode === "multiple" ? [] : null),
    onValueChange
  )
  const [anchor, setAnchor] = useState<ISODate | null>(null)
  const rules: CalendarPickRules = {
    mode,
    min,
    max,
    unavailable,
    disabled,
    readOnly,
    deselectable,
    minDays,
    maxDays,
  }
  const persianSystem = calendarSystem === "persian"
  const count = persianSystem ? 1 : Math.max(1, Math.trunc(requestedMonths))
  const [cursor, setCursor] = useState(() =>
    clampDate(
      month
        ? month + "-01"
        : defaultMonth
          ? defaultMonth + "-01"
          : (firstSelected(valueProp ?? defaultValue) ?? today),
      min,
      max
    )
  )
  const [first, setFirst] = useState(cursor.slice(0, 7) + "-01")
  const nodes = useRef(new Map<string, View>())
  const shouldFocus = useRef(autoFocus)
  const weekStart = React.useMemo(
    () => calendarWeekStart(locale, weekStartsOn),
    [locale, weekStartsOn]
  )
  const compactPersian = persianSystem && /^fa(?:-|$)/i.test(locale ?? "")
  const weekdayLabels = compactPersian
    ? [
        ...persianShortWeekdays.slice(weekStart),
        ...persianShortWeekdays.slice(0, weekStart),
      ]
    : weekdayNames(locale, "short", weekStart)
  const weekdayDescriptions = weekdayNames(locale, "long", weekStart)
  const persian = React.useMemo(
    () => (persianSystem ? persianMonth(cursor, weekStart) : null),
    [persianSystem, cursor, weekStart]
  )
  const localized = React.useMemo(
    () => ({
      day: new Intl.DateTimeFormat(locale, {
        calendar: calendarSystem,
        day: "numeric",
        timeZone: "UTC",
      }),
      month: new Intl.DateTimeFormat(locale, {
        calendar: calendarSystem,
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      full: new Intl.DateTimeFormat(locale, {
        calendar: calendarSystem,
        dateStyle: "full",
        timeZone: "UTC",
      }),
    }),
    [locale, calendarSystem]
  )
  /** Shows `firstMonth` first, reporting the change. */
  function show(firstMonth: ISODate) {
    const next = firstMonth.slice(0, 7) + "-01"
    if (next === first) return
    setFirst(next)
    onMonthChange?.(next.slice(0, 7))
  }
  /** Moves focus to `day`, bringing its month into view. */
  function focusDate(day: ISODate) {
    const next = clampDate(day, min, max)
    if (persian) {
      if (next.slice(0, 7) !== cursor.slice(0, 7))
        onMonthChange?.(next.slice(0, 7))
    } else if (monthIndex(next) < monthIndex(first)) show(next)
    else if (monthIndex(next) > monthIndex(first) + count - 1)
      show(addMonths(next, 1 - count))
    setCursor(next)
  }
  function adjacent(step: number) {
    return persian
      ? step < 0
        ? persian.previous
        : persian.next
      : addMonths(cursor, step)
  }
  useEffect(() => {
    if (!month) return
    setFirst(month + "-01")
    setCursor((current) =>
      monthIndex(current) >= monthIndex(month + "-01") &&
      monthIndex(current) < monthIndex(month + "-01") + count
        ? current
        : clampDate(month + "-01", min, max)
    )
  }, [month, min, max, count])

  useLayoutEffect(() => {
    if (!shouldFocus.current) return
    // AppKit can move the responder only after this day's focusable prop commits.
    const frame = requestAnimationFrame(() => {
      const node = nodes.current.get(cursor)
      if (node) {
        shouldFocus.current = false
        focusControl(node)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [cursor])

  function moveCursor(day: ISODate) {
    const next = clampDate(day, min, max)
    if (next === cursor) return
    shouldFocus.current = true
    focusDate(next)
  }
  function pick(day: ISODate) {
    const picked = pickDate({ value, anchor }, day, rules)
    setAnchor(picked.anchor)
    if (picked.value !== undefined) setValue(picked.value)
    if (!disabled && !readOnly)
      onPick?.(picked.value ?? value, picked.anchor === null)
  }
  // Keys follow the shared Calendar model, as on web. A Persian calendar's Page keys turn its own months instead.
  const keys = keyboardProps(
    [...calendarKeys, "Escape"],
    (key, shift) => {
      if (key === "Escape") {
        if (escapeCalendar({ value, anchor })) setAnchor(null)
        return
      }
      if (persian && !shift && (key === "PageDown" || key === "PageUp"))
        return moveCursor(adjacent(key === "PageDown" ? 1 : -1))
      const next = calendarKey(cursor, key, {
        shift,
        direction,
        weekStartsOn: weekStart,
        min,
        max,
      })
      if (next !== undefined) moveCursor(next)
    },
    { withShift: ["PageUp", "PageDown"] }
  )
  const range = mode === "range" && Array.isArray(value) ? value : null
  function selectedDay(day: ISODate) {
    if (day === anchor) return true
    if (mode === "multiple") return Array.isArray(value) && value.includes(day)
    if (range) return day === range[0] || day === range[1]
    return day === value
  }
  const currentYear = Number(today.slice(0, 4))
  const firstYear = Number(
    min?.slice(0, 4) ?? Math.min(Number(cursor.slice(0, 4)), currentYear - 100)
  )
  const lastYear = Number(
    max?.slice(0, 4) ?? Math.max(Number(cursor.slice(0, 4)), currentYear + 20)
  )
  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const value = String(i + 1).padStart(2, "0")
    return {
      value,
      label: formatDate("2000-" + value + "-01", locale, { month: "long" }),
    }
  })
  const yearOptions = Array.from(
    { length: Math.max(0, lastYear - firstYear + 1) },
    (_, i) => String(firstYear + i)
  )
  const panels = Array.from({ length: count }, (_, index) =>
    persian ? cursor : addMonths(first, index)
  )
  return (
    <View
      style={{
        flexDirection: count > 1 && desktop ? "row" : "column",
        gap: 16,
        direction,
      }}
    >
      {panels.map((panelMonth, index) => {
        const weeks =
          persian?.weeks ??
          monthGrid(panelMonth, { weekStartsOn: weekStart, fixedWeeks })
        const heading = localized.month.format(
          new Date(panelMonth.slice(0, 7) + "-01T12:00:00Z")
        )
        const firstPanel = index === 0,
          lastPanel = index === count - 1
        return (
          <View
            key={index}
            style={[
              styles.calendar,
              count > 1 && desktop && { flex: 1 },
              dayDetail && { maxWidth: 336 },
              renderWeekNumber && { maxWidth: 288 },
              daySize
                ? { maxWidth: daySize * (renderWeekNumber ? 8 : 7) }
                : undefined,
            ]}
          >
            <View
              style={[styles.header, daySize ? { marginBottom: 8 } : undefined]}
            >
              {firstPanel ? (
                <Button
                  size="icon-sm"
                  pressFeedback={false}
                  variant="ghost"
                  aria-label="Previous month"
                  disabled={!!min && monthIndex(first) <= monthIndex(min)}
                  onClick={() => {
                    if (persian) return focusDate(adjacent(-1))
                    show(addMonths(first, -1))
                    setCursor(clampDate(addMonths(cursor, -1), min, max))
                  }}
                >
                  <Icon
                    name={direction === "rtl" ? "caret-right" : "caret-left"}
                  />
                </Button>
              ) : (
                <View style={{ width: controlHeight(controlHeights.sm) }} />
              )}
              {captionLayout === "dropdown" ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    flexShrink: 1,
                  }}
                >
                  <Select
                    value={panelMonth.slice(5, 7)}
                    onValueChange={(chosen) =>
                      focusDate(
                        addMonths(
                          panelMonth.slice(0, 4) + "-" + chosen + "-01",
                          -index
                        )
                      )
                    }
                  >
                    <SelectTrigger
                      aria-label="Month"
                      size="sm"
                      style={dropdownTrigger}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {monthOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={panelMonth.slice(0, 4)}
                    onValueChange={(year) =>
                      focusDate(
                        addMonths(year + panelMonth.slice(4, 7) + "-01", -index)
                      )
                    }
                  >
                    <SelectTrigger
                      aria-label="Year"
                      size="sm"
                      style={dropdownTrigger}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {yearOptions.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </View>
              ) : (
                <Text type="label" accessibilityRole="header">
                  {heading}
                </Text>
              )}
              {lastPanel ? (
                <Button
                  size="icon-sm"
                  pressFeedback={false}
                  variant="ghost"
                  aria-label="Next month"
                  disabled={
                    !!max && monthIndex(first) + count - 1 >= monthIndex(max)
                  }
                  onClick={() => {
                    if (persian) return focusDate(adjacent(1))
                    show(addMonths(first, 1))
                    setCursor(clampDate(addMonths(cursor, 1), min, max))
                  }}
                >
                  <Icon
                    name={direction === "rtl" ? "caret-left" : "caret-right"}
                  />
                </Button>
              ) : (
                <View style={{ width: controlHeight(controlHeights.sm) }} />
              )}
            </View>
            <View style={styles.week}>
              {renderWeekNumber && (
                <View style={styles.weekday}>
                  <Text
                    type="caption"
                    accessibilityLabel="Week number"
                    style={{ color: palette["muted-foreground"] }}
                  >
                    Wk
                  </Text>
                </View>
              )}
              {weekdayLabels.map((name, i) => (
                <View key={i} style={styles.weekday}>
                  <Text
                    type="caption"
                    numberOfLines={1}
                    accessibilityLabel={weekdayDescriptions[i]}
                    style={{
                      color: palette["muted-foreground"],
                      ...(daySize && { fontSize: 12.8, lineHeight: 22.4 }),
                    }}
                  >
                    {name}
                  </Text>
                </View>
              ))}
            </View>
            <View {...keys} style={{ gap: daySize ? 8 : desktop ? 4 : 0 }}>
              {weeks.map((week) => (
                <View key={week[0]} style={styles.week}>
                  {renderWeekNumber && (
                    <View
                      style={[styles.weekday, { justifyContent: "center" }]}
                    >
                      <Text
                        type="caption"
                        style={{ color: palette["muted-foreground"] }}
                      >
                        {renderWeekNumber(week[0])}
                      </Text>
                    </View>
                  )}
                  {week.map((day, column) => {
                    const current = persian
                      ? day >= persian.start && day < persian.next
                      : day.slice(0, 7) === panelMonth.slice(0, 7)
                    // Beside another month's panel, a day outside this panel's month shows only in its own.
                    const hidden =
                      !current &&
                      (!showOutsideDays ||
                        (!firstPanel && day < panelMonth) ||
                        (!lastPanel && day > panelMonth))
                    if (hidden) return <View key={day} style={{ flex: 1 }} />
                    const selected = selectedDay(day)
                    const within = !!range && day >= range[0] && day <= range[1]
                    const outOfBounds =
                      (!!min && day < min) || (!!max && day > max)
                    const blocked = blockedDate(day, rules)
                    const detail = current ? dayDetail?.(day) : undefined
                    const corners = within
                      ? {
                          borderTopStartRadius:
                            column === 0 || day === range?.[0] ? radii.md : 0,
                          borderBottomStartRadius:
                            column === 0 || day === range?.[0] ? radii.md : 0,
                          borderTopEndRadius:
                            column === 6 || day === range?.[1] ? radii.md : 0,
                          borderBottomEndRadius:
                            column === 6 || day === range?.[1] ? radii.md : 0,
                        }
                      : undefined
                    return (
                      <View
                        key={day}
                        style={[
                          { flex: 1 },
                          within && {
                            backgroundColor: palette.muted,
                            ...corners,
                          },
                        ]}
                      >
                        <Action
                          ref={(node) => {
                            if (!current) return
                            if (node) nodes.current.set(day, node)
                            else nodes.current.delete(day)
                          }}
                          testID={"day-" + day}
                          accessibilityLabel={[
                            localized.full.format(new Date(day + "T12:00:00Z")),
                            detail,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                          accessibilityState={{ selected: selected || within }}
                          focusable={!disabled && current && cursor === day}
                          disabled={disabled || blocked}
                          // An unavailable date still takes keyboard focus, as on web; it just can't be picked.
                          focusableWhenDisabled={!disabled && !outOfBounds}
                          onPress={() => {
                            // A press focuses the day, as a click does on web, so the arrows carry on from it.
                            if (pressFocuses) {
                              if (day === cursor)
                                focusControl(nodes.current.get(day) ?? null)
                              else shouldFocus.current = true
                            }
                            focusDate(day)
                            pick(day)
                          }}
                          restingBackgroundColor={
                            !within && day === today
                              ? palette.accent
                              : undefined
                          }
                          style={{
                            ...styles.day,
                            borderRadius: radii.md,
                            ...(daySize && { minHeight: daySize }),
                            ...(dayDetail && {
                              flexDirection: "column",
                              minHeight: 48,
                              gap: 0,
                            }),
                            ...(within &&
                              !selected && { borderRadius: 0, ...corners }),
                          }}
                        >
                          {selected && (
                            <View
                              pointerEvents="none"
                              style={{
                                position: "absolute",
                                inset: -1,
                                borderRadius: radii.md,
                                backgroundColor: palette.primary,
                              }}
                            />
                          )}
                          <Text
                            type="body-sm"
                            accessible={false}
                            style={{
                              textDecorationLine:
                                blocked && !outOfBounds
                                  ? "line-through"
                                  : "none",
                              fontVariant: ["tabular-nums"],
                              color: selected
                                ? palette["primary-foreground"]
                                : current
                                  ? palette.foreground
                                  : palette["muted-foreground"],
                            }}
                          >
                            {localized.day.format(new Date(day + "T12:00:00Z"))}
                          </Text>
                          {!!detail && (
                            <Text
                              accessible={false}
                              type="caption"
                              style={{
                                fontSize: 10,
                                color: selected
                                  ? palette["primary-foreground"]
                                  : palette["muted-foreground"],
                              }}
                            >
                              {detail}
                            </Text>
                          )}
                        </Action>
                      </View>
                    )
                  })}
                </View>
              ))}
            </View>
          </View>
        )
      })}
    </View>
  )
}
const dropdownTrigger = {
  paddingLeft: 8,
  paddingRight: 8,
  gap: 6,
}

/**
 * A button that opens a Calendar below it. It takes the Calendar's props, range mode included, and closes when a pick
 * completes, including picking the selected date again, which changes nothing: the calendar tells it about every pick,
 * as ui-sdk tells web's picker. A visible label composes around it in a `Field`.
 */
type PickerExtras = {
  id?: string
  "aria-label"?: string
  placeholder?: string
  testID?: string
}
export type DatePickerProps = Omit<CalendarProps, "autoFocus"> & PickerExtras
export function DatePicker(
  props: Omit<CalendarModeProps<"single">, "autoFocus"> & PickerExtras
): React.ReactNode
export function DatePicker(
  props: Omit<CalendarModeProps<"range">, "autoFocus"> & PickerExtras
): React.ReactNode
export function DatePicker(props: DatePickerProps): React.ReactNode
export function DatePicker(
  props:
    | DatePickerProps
    | (Omit<CalendarModeProps<"single">, "autoFocus"> & PickerExtras)
    | (Omit<CalendarModeProps<"range">, "autoFocus"> & PickerExtras)
) {
  return <DatePickerButton {...(props as DatePickerProps)} />
}
function DatePickerButton({
  id,
  "aria-label": ariaLabel,
  placeholder = "Pick a date",
  testID,
  ...props
}: DatePickerProps) {
  const palette = usePalette()
  const [open, setOpen] = useState(false)
  const trigger = useRef<View>(null)
  const [value, setValue] = useControllableState<CalendarValue>(
    props.value,
    props.defaultValue ?? (props.mode === "multiple" ? [] : null),
    props.onValueChange
  )
  const field = useFieldControl(id, {
    disabled: !!props.disabled,
    activate: () => setOpen(true),
  })
  const format = (date: ISODate) =>
    formatDate(date, props.locale, { dateStyle: "long" })
  const caption =
    typeof value === "string"
      ? format(value)
      : Array.isArray(value) && value.length
        ? props.mode === "range"
          ? value.map(format).join(" – ")
          : value.map(format).join(", ")
        : placeholder
  const empty = caption === placeholder
  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        testID={testID}
        disabled={props.disabled}
        aria-label={ariaLabel ?? field.label}
        accessibilityValue={{ text: caption }}
        labelStyle={{
          fontWeight: "400",
          color: empty ? palette["muted-foreground"] : palette.foreground,
        }}
        accessibilityState={{ expanded: open }}
        onClick={() => setOpen(true)}
        style={{
          width: "100%",
          maxWidth: props.mode === "range" ? 300 : 240,
          justifyContent: "space-between",
        }}
      >
        {caption}
        <MorphIcon
          name="chevron"
          active={open}
          size={16}
          color={palette["muted-foreground"]}
        />
      </Button>
      {open && (
        <Overlay
          anchor={trigger}
          returnFocus={trigger}
          preferredWidth={276 * Math.max(1, props.months ?? 1)}
          trapFocus
          onDismiss={() => setOpen(false)}
        >
          <View
            style={{ padding: 12, gap: 8 }}
            {...keyboardProps(["Escape"], () => setOpen(false))}
          >
            <PickListener
              value={(_, complete) => {
                if (complete && props.mode !== "multiple") setOpen(false)
              }}
            >
              <Calendar
                {...(props as CalendarProps)}
                value={value}
                onValueChange={setValue}
                autoFocus
              />
            </PickListener>
            {!desktop && <Button onClick={() => setOpen(false)}>Close</Button>}
          </View>
        </Overlay>
      )}
    </>
  )
}
