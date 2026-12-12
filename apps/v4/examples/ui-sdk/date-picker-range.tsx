"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/dist/ssr"
import { addDays, formatDateRange, todayDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DatePickerWithRange() {
  const start = `${todayDate().slice(0, 4)}-01-20`
  const [date, setDate] = React.useState<string[] | null>([
    start,
    addDays(start, 20),
  ])

  return (
    <Field className="mx-auto w-full max-w-60">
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
          <CalendarIcon data-icon="inline-start" />
          {date ? (
            formatDateRange(date[0], date[1], "en-US", { dateStyle: "medium" })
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
  )
}
