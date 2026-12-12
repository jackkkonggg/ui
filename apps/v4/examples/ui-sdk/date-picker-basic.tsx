"use client"

import * as React from "react"
import { formatDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DatePickerSimple() {
  const [date, setDate] = React.useState<string | null>(null)

  return (
    <Field className="mx-auto w-full max-w-44">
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
  )
}
