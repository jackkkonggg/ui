"use client"

import * as React from "react"
import { format } from "date-fns"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar-day-picker"
import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DatePickerSimple() {
  const [date, setDate] = React.useState<Date>()

  return (
    <Field className="mx-auto w-44">
      <FieldLabel htmlFor="date-picker-simple">Date</FieldLabel>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              id="date-picker-simple"
              className="justify-start font-normal"
            />
          }
        >
          {date ? format(date, "PPP") : <span>Pick a date</span>}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            defaultMonth={date}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}
