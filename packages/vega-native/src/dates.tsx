import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { calendarKey, calendarKeys } from "@jackkkonggg/vega-ui/calendar"
import {
  addMonths,
  clampDate,
  formatDate,
  isISODate,
  monthGrid,
  toISODate,
  weekdayNames,
} from "@ui-sdk/core/date"
import { Platform, StyleSheet, View } from "react-native"

import { Action } from "./action"
import { calendarWeekStart, persianMonth } from "./calendar-month"
import { Button } from "./controls"
import { useDirection } from "./direction"
import { focusControl } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { Overlay } from "./overlay"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"

export type CalendarProps = {
  value?: string
  onValueChange: (date: string) => void
  locale?: string
  min?: string
  max?: string
  range?: readonly [string, string?]
  autoFocus?: boolean
  month?: string
  onMonthChange?: (month: string) => void
  panelPosition?: "first" | "last"
  daySize?: number
  fixedWeeks?: boolean
  weekStartsOn?: number
  renderWeekNumber?: (start: string) => string | number
  dayDetail?: (date: string) => string
  unavailable?: (date: string) => boolean
  calendarSystem?: "gregory" | "persian"
  rtl?: boolean
  captionLayout?: "label" | "dropdown"
}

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
    minHeight: desktop ? 36 : 44,
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: "center",
    borderRadius: radii.md,
  },
})

export function Calendar({
  value,
  onValueChange,
  locale,
  min,
  max,
  range,
  autoFocus = false,
  month,
  onMonthChange,
  panelPosition,
  daySize,
  fixedWeeks = false,
  weekStartsOn,
  renderWeekNumber,
  dayDetail,
  unavailable,
  calendarSystem = "gregory",
  rtl = false,
  captionLayout = "label",
}: CalendarProps) {
  const palette = usePalette()
  const readingDirection = useDirection()
  const today = toISODate(new Date())!
  const [cursor, setCursor] = useState(() =>
    clampDate(
      month ? month + "-01" : isISODate(value) ? value : today,
      min,
      max
    )
  )
  const nodes = useRef(new Map<string, View>())
  const shouldFocus = useRef(autoFocus)
  const weekStart = React.useMemo(
    () => calendarWeekStart(locale, weekStartsOn),
    [locale, weekStartsOn]
  )
  const compactPersian =
    calendarSystem === "persian" && /^fa(?:-|$)/i.test(locale ?? "")
  const weekdayLabels = compactPersian
    ? [
        ...persianShortWeekdays.slice(weekStart),
        ...persianShortWeekdays.slice(0, weekStart),
      ]
    : weekdayNames(locale, "short", weekStart)
  const weekdayDescriptions = weekdayNames(locale, "long", weekStart)
  const persian = React.useMemo(
    () =>
      calendarSystem === "persian" ? persianMonth(cursor, weekStart) : null,
    [calendarSystem, cursor, weekStart]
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
  function focusDate(day: string) {
    const next = clampDate(day, min, max)
    if (next.slice(0, 7) !== cursor.slice(0, 7))
      onMonthChange?.(next.slice(0, 7))
    setCursor(next)
  }
  function adjacent(direction: number) {
    return persian
      ? direction < 0
        ? persian.previous
        : persian.next
      : addMonths(cursor, direction)
  }
  const heading = localized.month.format(new Date(cursor + "T12:00:00Z"))
  const weeks =
    persian?.weeks ??
    monthGrid(cursor, {
      weekStartsOn: weekStart,
      fixedWeeks,
    })

  const currentYear = Number(today.slice(0, 4))
  const firstYear = Number(
    min?.slice(0, 4) ?? Math.min(Number(cursor.slice(0, 4)), currentYear - 100)
  )
  const lastYear = Number(
    max?.slice(0, 4) ?? Math.max(Number(cursor.slice(0, 4)), currentYear + 20)
  )
  const months = Array.from({ length: 12 }, (_, i) => {
    const value = String(i + 1).padStart(2, "0")
    return {
      value,
      label: formatDate("2000-" + value + "-01", locale, { month: "long" }),
    }
  })
  const years = Array.from(
    { length: Math.max(0, lastYear - firstYear + 1) },
    (_, i) => {
      const value = String(firstYear + i)
      return { value, label: value }
    }
  )
  useEffect(() => {
    setCursor((current) =>
      clampDate(
        month
          ? current.slice(0, 7) === month
            ? current
            : month + "-01"
          : isISODate(value)
            ? value
            : current,
        min,
        max
      )
    )
  }, [value, min, max, month])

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

  function moveCursor(day: string) {
    const next = clampDate(day, min, max)
    if (next === cursor) return
    shouldFocus.current = true
    focusDate(next)
  }
  // Keys follow the shared Calendar model, as on web. A Persian calendar's Page keys turn its own months instead.
  const keys = keyboardProps(
    [...calendarKeys],
    (key, shift) => {
      if (persian && !shift && (key === "PageDown" || key === "PageUp"))
        return moveCursor(adjacent(key === "PageDown" ? 1 : -1))
      const next = calendarKey(cursor, key, {
        shift,
        direction: rtl ? "rtl" : readingDirection,
        weekStartsOn: weekStart,
        min,
        max,
      })
      if (next !== undefined) moveCursor(next)
    },
    { withShift: ["PageUp", "PageDown"] }
  )
  return (
    <View
      style={[
        styles.calendar,
        dayDetail && { maxWidth: 336 },
        renderWeekNumber && { maxWidth: 288 },
        daySize
          ? { maxWidth: daySize * (renderWeekNumber ? 8 : 7) }
          : undefined,
        { direction: rtl ? "rtl" : "ltr" },
      ]}
    >
      <View style={[styles.header, daySize ? { marginBottom: 8 } : undefined]}>
        {panelPosition === "last" ? (
          <View style={{ width: 32 }} />
        ) : (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Previous month"
            disabled={!!min && cursor.slice(0, 7) <= min.slice(0, 7)}
            onClick={() => focusDate(adjacent(-1))}
          >
            <Icon name={rtl ? "caret-right" : "caret-left"} />
          </Button>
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
              value={cursor.slice(5, 7)}
              onValueChange={(month) =>
                focusDate(
                  clampDate(cursor.slice(0, 4) + "-" + month + "-01", min, max)
                )
              }
            >
              <SelectTrigger
                aria-label="Month"
                size="sm"
                style={{
                  minHeight: 32,
                  paddingLeft: 8,
                  paddingRight: 8,
                  gap: 6,
                }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={cursor.slice(0, 4)}
              onValueChange={(year) =>
                focusDate(
                  clampDate(year + cursor.slice(4, 7) + "-01", min, max)
                )
              }
            >
              <SelectTrigger
                aria-label="Year"
                size="sm"
                style={{
                  minHeight: 32,
                  paddingLeft: 8,
                  paddingRight: 8,
                  gap: 6,
                }}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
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
        {panelPosition === "first" ? (
          <View style={{ width: 32 }} />
        ) : (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Next month"
            disabled={!!max && cursor.slice(0, 7) >= max.slice(0, 7)}
            onClick={() => focusDate(adjacent(1))}
          >
            <Icon name={rtl ? "caret-left" : "caret-right"} />
          </Button>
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
              <View style={[styles.weekday, { justifyContent: "center" }]}>
                <Text
                  type="caption"
                  style={{ color: palette["muted-foreground"] }}
                >
                  {renderWeekNumber(week[0])}
                </Text>
              </View>
            )}
            {week.map((day, column) => {
              const selected =
                day === value || day === range?.[0] || day === range?.[1]
              const within = !!range?.[1] && day >= range[0] && day <= range[1]
              const current = persian
                ? day >= persian.start && day < persian.next
                : day.slice(0, 7) === cursor.slice(0, 7)
              if (
                !current &&
                ((panelPosition === "first" && day > cursor) ||
                  (panelPosition === "last" && day < cursor))
              ) {
                return <View key={day} style={{ flex: 1 }} />
              }
              const blocked = unavailable?.(day)
              const detail = current ? dayDetail?.(day) : undefined
              const rangeCorners = within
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
                      ...rangeCorners,
                    },
                  ]}
                >
                  <Action
                    ref={(node) => {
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
                    focusable={cursor === day}
                    disabled={
                      !!((min && day < min) || (max && day > max) || blocked)
                    }
                    // An unavailable date still takes keyboard focus, as on web; it just can't be picked.
                    focusableWhenDisabled={
                      !!blocked && !(min && day < min) && !(max && day > max)
                    }
                    onPress={() => {
                      // A press focuses the day on macOS, as a click does on web, so the arrows carry on from it.
                      if (Platform.OS === "macos") {
                        if (day === cursor)
                          focusControl(nodes.current.get(day) ?? null)
                        else shouldFocus.current = true
                      }
                      focusDate(day)
                      onValueChange(day)
                    }}
                    restingBackgroundColor={
                      !within && day === today ? palette.accent : undefined
                    }
                    style={{
                      ...styles.day,
                      ...(daySize && { minHeight: daySize }),
                      ...(dayDetail && {
                        flexDirection: "column",
                        minHeight: 48,
                        gap: 0,
                      }),
                      ...(within &&
                        !selected && { borderRadius: 0, ...rangeCorners }),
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
                        textDecorationLine: blocked ? "line-through" : "none",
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
}

export function DatePicker({
  onClear,
  label,
  testID,
  hideLabel = false,
  ...props
}: Omit<CalendarProps, "autoFocus"> & {
  onClear?: () => void
  label: string
  testID?: string
  hideLabel?: boolean
}) {
  const palette = usePalette()
  const [open, setOpen] = useState(false)
  const trigger = useRef<View>(null)
  const caption = props.value
    ? formatDate(props.value, props.locale, { dateStyle: "long" })
    : "Pick a date"
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel && <Text type="label">{label}</Text>}
      <Button
        ref={trigger}
        variant="outline"
        testID={testID}
        aria-label={label}
        accessibilityValue={{ text: caption }}
        labelStyle={{
          fontWeight: "400",
          color: props.value ? palette.foreground : palette["muted-foreground"],
        }}
        accessibilityState={{ expanded: open }}
        onClick={() => setOpen(true)}
        style={{
          width: "100%",
          maxWidth: 240,
          justifyContent: "space-between",
        }}
      >
        {caption}
        <Icon name="caret-down" size={16} color={palette["muted-foreground"]} />
      </Button>
      {open && (
        <Overlay
          anchor={trigger}
          returnFocus={trigger}
          preferredWidth={276}
          trapFocus
          onDismiss={() => setOpen(false)}
        >
          <View
            style={{ padding: 12, gap: 8 }}
            {...keyboardProps(["Escape"], () => setOpen(false))}
          >
            <Calendar
              {...props}
              autoFocus
              onValueChange={(date) => {
                if (onClear && date === props.value) {
                  onClear()
                  return
                }
                props.onValueChange(date)
                setOpen(false)
              }}
            />
            {!desktop && <Button onClick={() => setOpen(false)}>Close</Button>}
          </View>
        </Overlay>
      )}
    </View>
  )
}
