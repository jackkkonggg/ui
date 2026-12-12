"use client"

import * as React from "react"
import {
  CalendarBlankIcon,
  CaretDownIcon,
  ClockIcon,
} from "@phosphor-icons/react/ssr"
import {
  addDays,
  formatDate,
  formatDateRange,
  todayDate,
  weekday,
} from "@ui-sdk/core/date"
import { getWeek, parseISO } from "date-fns"

import { BrowserExample } from "@/registry/bases/ui-sdk/components/browser-example"
import {
  Example,
  ExampleWrapper,
} from "@/registry/bases/ui-sdk/components/example"
import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"
import { Card, CardContent, CardFooter } from "@/registry/bases/ui-sdk/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/registry/bases/ui-sdk/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/bases/ui-sdk/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/ui-sdk/ui/popover"

export default function CalendarExample() {
  return (
    <ExampleWrapper>
      <CalendarSingle />
      <CalendarMultiple />
      <CalendarWeekNumbers />
      <CalendarBookedDates />
      <CalendarRange />
      <CalendarRangeMultipleMonths />
      <CalendarWithTime />
      <CalendarWithPresets />
      <CalendarCustomDays />
      <DatePickerSimple />
      <DataPickerWithDropdowns />
      <DatePickerWithRange />
      <CalendarInCard />
      <CalendarInPopover />
    </ExampleWrapper>
  )
}

function CalendarInCard() {
  return (
    <Example title="In Card">
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar mode="single" deselectable />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarInPopover() {
  return (
    <Example title="In Popover">
      <Popover>
        <PopoverTrigger
          render={<Button variant="outline" className="px-2.5 font-normal" />}
        >
          <CalendarBlankIcon data-icon="inline-start" />
          Open Calendar
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" deselectable />
        </PopoverContent>
      </Popover>
    </Example>
  )
}

function CalendarSingle() {
  return (
    <Example title="Single">
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            deselectable
            defaultValue={todayDate().slice(0, 7) + "-12"}
            captionLayout="dropdown"
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarMultiple() {
  return (
    <Example title="Multiple">
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar mode="multiple" />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarRange() {
  const start = `${todayDate().slice(0, 4)}-01-12`

  return (
    <Example
      title="Range"
      containerClassName="lg:col-span-full 2xl:col-span-full"
      className="p-12"
    >
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar
            mode="range"
            defaultValue={[start, addDays(start, 30)]}
            months={2}
            min="1900-01-01"
            max={todayDate()}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarRangeMultipleMonths() {
  const start = `${todayDate().slice(0, 4)}-04-12`

  return (
    <Example
      title="Range Multiple Months"
      containerClassName="lg:col-span-full 2xl:col-span-full"
      className="p-12"
    >
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <BrowserExample fallbackClassName="h-228 w-62 md:h-76 md:w-186">
            <Calendar
              mode="range"
              defaultValue={[start, addDays(start, 60)]}
              months={3}
              locale="es"
              fixedWeeks
            />
          </BrowserExample>
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarBookedDates() {
  const bookedDates = {
    from: `${todayDate().slice(0, 4)}-02-12`,
    to: `${todayDate().slice(0, 4)}-02-26`,
  }

  return (
    <Example title="Booked Dates">
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            deselectable
            defaultValue={`${todayDate().slice(0, 4)}-02-03`}
            unavailable={bookedDates}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarWithTime() {
  return (
    <Example title="With Time">
      <Card size="sm" className="mx-auto w-fit">
        <CardContent>
          <Calendar
            mode="single"
            deselectable
            defaultValue={todayDate().slice(0, 7) + "-12"}
            className="p-0"
          />
        </CardContent>
        <CardFooter className="border-t bg-card">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="time-from">Start Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-from"
                  type="time"
                  step="1"
                  defaultValue="10:30:00"
                  className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <ClockIcon className="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor="time-to">End Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-to"
                  type="time"
                  step="1"
                  defaultValue="12:30:00"
                  className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <ClockIcon className="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CalendarCustomDays() {
  const start = `${todayDate().slice(0, 4)}-12-08`

  return (
    <Example title="Custom Days">
      <Card className="mx-auto w-full max-w-[360px] p-0">
        <CardContent className="@container p-0">
          <Calendar
            mode="range"
            defaultValue={[start, addDays(start, 10)]}
            months={1}
            captionLayout="dropdown"
            className="mx-auto [--cell-size:min(2.5rem,calc((100cqi-1.5rem)/7))] md:[--cell-size:min(3rem,calc((100cqi-1.5rem)/7))] @max-[18rem]:px-1 @max-[18rem]:[&_[data-slot=select-trigger]]:px-1"
            renderDay={({ date, label, outside }) => (
              <>
                {label}
                {!outside && (
                  <span>
                    {[0, 6].includes(weekday(date)) ? "$120" : "$100"}
                  </span>
                )}
              </>
            )}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarWithPresets() {
  const [date, setDate] = React.useState<string | null>(
    `${todayDate().slice(0, 4)}-02-12`
  )
  const [currentMonth, setCurrentMonth] = React.useState(
    todayDate().slice(0, 7)
  )

  return (
    <Example title="With Presets">
      <Card className="mx-auto w-full max-w-[300px]" size="sm">
        <CardContent className="@container">
          <Calendar
            mode="single"
            deselectable
            value={date}
            onValueChange={(value) =>
              setDate(typeof value === "string" ? value : null)
            }
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            fixedWeeks
            className="p-0 [--cell-size:min(2.375rem,calc(100cqi/7))]"
          />
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2 border-t">
          {[
            { label: "Today", value: 0 },
            { label: "Tomorrow", value: 1 },
            { label: "In 3 days", value: 3 },
            { label: "In a week", value: 7 },
            { label: "In 2 weeks", value: 14 },
          ].map((preset) => (
            <Button
              key={preset.value}
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                const newDate = addDays(todayDate(), preset.value)
                setDate(newDate)
                setCurrentMonth(newDate.slice(0, 7))
              }}
            >
              {preset.label}
            </Button>
          ))}
        </CardFooter>
      </Card>
    </Example>
  )
}

function DatePickerSimple() {
  const [date, setDate] = React.useState<string | null>(null)

  return (
    <Example title="Date Picker Simple">
      <Field className="mx-auto w-full max-w-72">
        <FieldLabel htmlFor="date-picker-simple">Date</FieldLabel>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-simple"
                className="justify-start px-2.5 font-normal"
              />
            }
          >
            <CalendarBlankIcon data-icon="inline-start" />
            {date ? (
              formatDate(date, "en-US", { dateStyle: "long" })
            ) : (
              <span>Pick a date</span>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              deselectable
              value={date}
              onValueChange={(value) =>
                setDate(typeof value === "string" ? value : null)
              }
            />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function DatePickerWithRange() {
  const start = `${todayDate().slice(0, 4)}-01-20`
  const [date, setDate] = React.useState<string[] | null>([
    start,
    addDays(start, 20),
  ])

  return (
    <Example title="Date Picker Range">
      <Field className="mx-auto w-full max-w-72">
        <FieldLabel htmlFor="date-picker-range">Date Picker Range</FieldLabel>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-range"
                className="justify-start px-2.5 font-normal"
              />
            }
          >
            <CalendarBlankIcon data-icon="inline-start" />
            {date ? (
              formatDateRange(date[0], date[1], "en-US", {
                dateStyle: "medium",
              })
            ) : (
              <span>Pick a date</span>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              value={date}
              onValueChange={(value) =>
                setDate(Array.isArray(value) ? value : null)
              }
              months={2}
            />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function DataPickerWithDropdowns() {
  const [date, setDate] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="Date Picker with Dropdowns">
      <Field className="mx-auto w-full max-w-72">
        <Popover open={open} onOpenChange={setOpen}>
          <FieldLabel htmlFor="date-picker-with-dropdowns-desktop">
            Date
          </FieldLabel>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-with-dropdowns-desktop"
                className="justify-start px-2.5 font-normal"
              />
            }
          >
            {date ? (
              formatDate(date, "en-US", { dateStyle: "long" })
            ) : (
              <span>Pick a date</span>
            )}
            <CaretDownIcon data-icon="inline-start" className="ml-auto" />
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              deselectable
              value={date}
              onValueChange={(value) =>
                setDate(typeof value === "string" ? value : null)
              }
              captionLayout="dropdown"
            />
            <div className="flex gap-2 border-t p-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                Done
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function CalendarWeekNumbers() {
  return (
    <Example title="Week Numbers" className="justify-center">
      <Card className="mx-auto w-fit p-0">
        <CardContent className="p-0">
          <Calendar
            mode="single"
            deselectable
            defaultValue={`${todayDate().slice(0, 4)}-02-03`}
            weekStartsOn={0}
            renderWeekNumber={(start) => getWeek(parseISO(start))}
          />
        </CardContent>
      </Card>
    </Example>
  )
}
