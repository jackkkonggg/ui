import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  addDays,
  addMonths,
  daysBetween,
  formatDate,
  parseDate,
  startOfWeek,
  todayDate,
  toISODate,
  weekday,
} from "@ui-sdk/core/date"
import { parseDate as naturalDate } from "chrono-node/en"
import { Platform, useWindowDimensions, View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { DemoFrame, DemoIcon, Hint } from "./layout"

type Range = readonly [string, string?]
function nextRange(range: Range, day: string): Range {
  if (range[1]) return [day]
  return day < range[0] ? [day, range[0]] : [range[0], day]
}
function CalendarFrame({
  children,
  width = 278,
  footer,
  card = false,
}: {
  children: React.ReactNode
  width?: number
  footer?: React.ReactNode
  card?: boolean
}) {
  const p = V.usePalette()
  return (
    <DemoFrame width={width}>
      <View
        style={{
          borderWidth: 1,
          borderColor: p.border,
          borderRadius: radii.lg,
          overflow: "hidden",
          backgroundColor: footer || card ? p.card : p.background,
        }}
      >
        <View style={{ padding: 12 }}>{children}</View>
        {footer && (
          <View
            style={{
              padding: 12,
              gap: 12,
              borderTopWidth: 1,
              borderColor: p.border,
            }}
          >
            {footer}
          </View>
        )}
      </View>
    </DemoFrame>
  )
}
function MonthPair({
  start,
  change,
}: {
  start: Range
  change: (value: Range) => void
}) {
  const [month, browse] = useState(start[0].slice(0, 7))
  const { width } = useWindowDimensions()
  const double = Platform.OS === "macos" && width >= 840
  return (
    <View style={{ flexDirection: double ? "row" : "column", gap: 16 }}>
      {Array.from({ length: 2 }, (_, i) => (
        <View key={i} style={{ ...(double && { flex: 1 }) }}>
          <V.Calendar
            daySize={32}
            panelPosition={i === 0 ? "first" : "last"}
            locale="en-US"
            range={start}
            month={addMonths(month + "-01", i).slice(0, 7)}
            onMonthChange={(next) =>
              browse(addMonths(next + "-01", -i).slice(0, 7))
            }
            onValueChange={(day) => change(nextRange(start, day))}
          />
        </View>
      ))}
    </View>
  )
}
function RangeCalendar() {
  const first = todayDate().slice(0, 4) + "-01-12"
  const [range, set] = useState<Range>([first, addDays(first, 30)])
  return (
    <CalendarFrame width={Platform.OS === "macos" ? 490 : 340}>
      <MonthPair start={range} change={set} />
    </CalendarFrame>
  )
}
function times(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)
}
function TimeField({
  label,
  initial,
  clock = false,
}: {
  label: string
  initial: string
  clock?: boolean
}) {
  const [value, set] = useState(initial),
    [touched, blur] = useState(false),
    [editing, edit] = useState(false)
  const display =
    !editing && times(value)
      ? new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
          second: value.length > 5 ? "2-digit" : undefined,
          timeZone: "UTC",
        }).format(new Date("2000-01-01T" + value + "Z"))
      : value
  return (
    <V.Field>
      <V.FieldLabel>{label}</V.FieldLabel>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label={label}
          value={display}
          onChangeText={set}
          onFocus={() => edit(true)}
          onBlur={() => {
            blur(true)
            edit(false)
          }}
          maxLength={8}
          keyboardType="numbers-and-punctuation"
        />
        <V.InputGroupAddon>
          {clock ? <Glyph name="Clock" size={16} /> : undefined}
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.FieldError>
        {touched && !times(value) ? "Use HH:MM or HH:MM:SS." : undefined}
      </V.FieldError>
    </V.Field>
  )
}
function CalendarExample({
  kind,
}: {
  kind:
    | "basic"
    | "caption"
    | "presets"
    | "time"
    | "booked"
    | "prices"
    | "weeks"
    | "persian"
    | "rtl"
}) {
  const now = todayDate(),
    year = now.slice(0, 4)
  const initial: Partial<Record<typeof kind, string>> = {
    presets: year + "-02-12",
    time: now.slice(0, 7) + "-12",
    booked: year + "-01-06",
    prices: year + "-12-08",
    weeks: year + "-01-12",
    persian: "2025-06-12",
    rtl: now,
  }
  const [date, set] = useState<string | undefined>(initial[kind]),
    [month, browse] = useState(
      kind === "presets" ? now.slice(0, 7) : undefined
    ),
    [locale, localize] = useState("ar")
  const [range, setRange] = useState<Range>([year + "-12-08", year + "-12-18"])
  const persian = kind === "persian",
    rtl = kind === "rtl",
    prices = kind === "prices"
  const daySize = prices ? 48 : kind === "presets" ? 38 : rtl ? 36 : 32
  const frameWidth = prices
    ? 360
    : kind === "presets"
      ? 300
      : Platform.OS === "macos"
        ? 26 + daySize * (kind === "weeks" ? 8 : 7)
        : kind === "weeks"
          ? 336
          : 304
  const calendar = (
    <V.Calendar
      daySize={daySize}
      value={prices ? undefined : date}
      month={month}
      onMonthChange={browse}
      onValueChange={(day) =>
        prices
          ? setRange(nextRange(range, day))
          : set(date === day ? undefined : day)
      }
      range={prices ? range : undefined}
      locale={persian ? "fa-IR" : rtl ? locale : "en-US"}
      calendarSystem={persian ? "persian" : "gregory"}
      rtl={persian || (rtl && locale !== "en")}
      weekStartsOn={persian ? 6 : kind === "weeks" ? 0 : undefined}
      captionLayout={kind === "caption" || prices || rtl ? "dropdown" : "label"}
      fixedWeeks={kind === "presets"}
      unavailable={
        kind === "booked"
          ? (day) => day >= year + "-01-12" && day <= year + "-01-26"
          : undefined
      }
      dayDetail={
        prices
          ? (day) => ([0, 6].includes(weekday(day)) ? "$120" : "$100")
          : undefined
      }
      renderWeekNumber={
        kind === "weeks"
          ? (day) => {
              const end = addDays(day, 6),
                first = startOfWeek(end.slice(0, 4) + "-01-01", 0)
              return 1 + Math.floor(daysBetween(first, day) / 7)
            }
          : undefined
      }
    />
  )
  return (
    <DemoFrame width={frameWidth} gap={8}>
      {rtl && (
        <V.Select value={locale} onValueChange={localize}>
          <V.SelectTrigger aria-label="Language">
            <V.SelectValue />
          </V.SelectTrigger>
          <V.SelectContent>
            {[
              { label: "Arabic", value: "ar" },
              { label: "English", value: "en" },
              { label: "Hebrew", value: "he" },
            ].map((option) => (
              <V.SelectItem key={option.value} value={option.value}>
                {option.label}
              </V.SelectItem>
            ))}
          </V.SelectContent>
        </V.Select>
      )}
      <CalendarFrame
        card={["weeks", "prices", "booked"].includes(kind)}
        width={frameWidth}
        footer={
          kind === "presets" ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {[
                ["Today", 0],
                ["Tomorrow", 1],
                ["In 3 days", 3],
                ["In a week", 7],
                ["In 2 weeks", 14],
              ].map(([label, n]) => (
                <V.Button
                  key={n}
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const day = addDays(now, Number(n))
                    browse(day.slice(0, 7))
                    set(day)
                  }}
                >
                  {String(label)}
                </V.Button>
              ))}
            </View>
          ) : kind === "time" ? (
            <>
              <TimeField label="Start Time" initial="10:30:00" clock />
              <TimeField label="End Time" initial="12:30:00" clock />
            </>
          ) : undefined
        }
      >
        {calendar}
      </CalendarFrame>
    </DemoFrame>
  )
}
function Picker({
  kind,
}: {
  kind: "basic" | "dob" | "range" | "time" | "input" | "natural"
}) {
  const now = todayDate(),
    start = now.slice(0, 4) + "-01-20",
    natural = kind === "natural",
    editable = natural || kind === "input",
    isRange = kind === "range"
  const label = {
    basic: "Date",
    dob: "Date of birth",
    range: "Date Picker Range",
    time: "Date",
    input: "Subscription Date",
    natural: "Schedule Date",
  }[kind]
  const dateLabel = (day: string) =>
    formatDate(day, "en-US", { year: "numeric", month: "long", day: "2-digit" })
  const [date, choose] = useState<string | undefined>(
    editable ? (natural ? addDays(now, 2) : "2025-06-01") : undefined
  )
  const [entry, setEntry] = useState(
    natural ? "In 2 days" : date ? dateLabel(date) : ""
  )
  const [range, setRange] = useState<Range>([start, addDays(start, 20)]),
    [open, show] = useState(false)
  const anchor = useRef<View>(null),
    { width } = useWindowDimensions()
  function edit(text: string) {
    setEntry(text)
    const next = natural
      ? toISODate(naturalDate(text))
      : parseDate(text, "en-US")
    if (next) choose(next)
  }
  function select(day: string) {
    choose(day)
    setEntry(dateLabel(day))
    show(false)
  }
  const [first, last] = range
  const labelButton = isRange
    ? last && last !== first
      ? formatDate(
          first,
          "en-US",
          first.slice(0, 4) === last.slice(0, 4)
            ? { month: "short", day: "numeric" }
            : { dateStyle: "medium" }
        ) +
        " – " +
        formatDate(last, "en-US", { dateStyle: "medium" })
      : formatDate(first, "en-US", { dateStyle: "medium" })
    : date
      ? formatDate(date, "en-US", {
          dateStyle: kind === "dob" ? "short" : "long",
        })
      : kind === "dob" || kind === "time"
        ? "Select date"
        : "Pick a date"
  return (
    <DemoFrame
      width={
        editable
          ? natural
            ? 320
            : 192
          : isRange
            ? 240
            : kind === "time"
              ? 320
              : 176
      }
    >
      <View
        style={{ flexDirection: kind === "time" ? "row" : "column", gap: 12 }}
      >
        <View style={{ flexGrow: kind === "time" ? 1 : 0, flexShrink: 1 }}>
          <V.Field>
            <V.FieldLabel>{label}</V.FieldLabel>
            {editable ? (
              <V.InputGroup>
                <V.InputGroupInput
                  aria-label={label}
                  value={entry}
                  onChangeText={edit}
                  placeholder={
                    natural ? "Tomorrow or next week" : "June 01, 2025"
                  }
                  onKeyPress={(e) => {
                    if (e.nativeEvent.key === "ArrowDown") show(true)
                  }}
                />
                <V.InputGroupAddon align="inline-end">
                  {
                    <V.Action
                      ref={anchor}
                      accessibilityLabel="Select date"
                      accessibilityState={{ expanded: open }}
                      onPress={() => show(true)}
                      style={{
                        paddingHorizontal: 2,
                        paddingVertical: 0,
                        minHeight: 26,
                      }}
                    >
                      <DemoIcon name="Calendar" muted />
                    </V.Action>
                  }
                </V.InputGroupAddon>
              </V.InputGroup>
            ) : (
              <V.Button
                ref={anchor}
                variant="outline"
                accessibilityState={{ expanded: open }}
                labelStyle={{ fontWeight: "400" }}
                onClick={() => show(true)}
                style={{
                  width: "100%",
                  justifyContent:
                    kind === "time" ? "space-between" : "flex-start",
                }}
              >
                {isRange && <V.Icon name="calendar" />}
                {labelButton}
                {kind === "time" ? (
                  <V.Icon name="caret-down" size={14} />
                ) : undefined}
              </V.Button>
            )}
            {natural && date && (
              <Hint>Your post will be published on {dateLabel(date)}.</Hint>
            )}
          </V.Field>
        </View>
        {kind === "time" && (
          <View style={{ width: 128 }}>
            <TimeField label="Time" initial="10:30:00" />
          </View>
        )}
      </View>
      {open && (
        <V.Overlay
          anchor={anchor}
          align={editable ? "end" : "start"}
          returnFocus={anchor}
          trapFocus
          preferredWidth={
            Platform.OS === "macos"
              ? isRange && width >= 840
                ? 490
                : 250
              : 304
          }
          onDismiss={() => show(false)}
        >
          <View style={{ padding: 12 }}>
            {isRange ? (
              <MonthPair start={range} change={setRange} />
            ) : (
              <V.Calendar
                autoFocus
                daySize={32}
                value={date}
                onValueChange={select}
                captionLayout={
                  kind === "dob" || kind === "time" || natural
                    ? "dropdown"
                    : "label"
                }
                min={
                  kind === "dob"
                    ? Number(now.slice(0, 4)) - 100 + "-01-01"
                    : undefined
                }
                max={kind === "dob" ? now : undefined}
              />
            )}
            {Platform.OS !== "macos" && (
              <V.Button onClick={() => show(false)}>Close</V.Button>
            )}
          </View>
        </V.Overlay>
      )}
    </DemoFrame>
  )
}
export const dateExamples = {
  "calendar-basic": () => <CalendarExample kind="basic" />,
  "calendar-caption": () => <CalendarExample kind="caption" />,
  "calendar-range": RangeCalendar,
  "calendar-presets": () => <CalendarExample kind="presets" />,
  "calendar-time": () => <CalendarExample kind="time" />,
  "calendar-booked-dates": () => <CalendarExample kind="booked" />,
  "calendar-custom-days": () => <CalendarExample kind="prices" />,
  "calendar-week-numbers": () => <CalendarExample kind="weeks" />,
  "calendar-hijri": () => <CalendarExample kind="persian" />,
  "calendar-rtl": () => <CalendarExample kind="rtl" />,
  "date-picker-basic": () => <Picker kind="basic" />,
  "date-picker-range": () => <Picker kind="range" />,
  "date-picker-dob": () => <Picker kind="dob" />,
  "date-picker-input": () => <Picker kind="input" />,
  "date-picker-time": () => <Picker kind="time" />,
  "date-picker-natural-language": () => <Picker kind="natural" />,
}
