"use client"

import * as React from "react"
import { CaretDownIcon as ChevronDownIcon } from "@phosphor-icons/react/dist/ssr"
import { formatDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Field, FieldGroup, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import { Input } from "@/styles/ui-sdk-vega/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DatePickerTime() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<string | null>(null)

  return (
    <FieldGroup className="mx-auto max-w-xs flex-row flex-wrap">
      <Field className="w-auto flex-auto">
        <FieldLabel htmlFor="date-picker-optional">Date</FieldLabel>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-optional"
                className="justify-between font-normal"
              />
            }
          >
            {date
              ? formatDate(date, "en-US", { dateStyle: "long" })
              : "Select date"}
            <ChevronDownIcon data-icon="inline-end" />
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              deselectable
              value={date}
              captionLayout="dropdown"
              onValueChange={(value) => {
                const date = typeof value === "string" ? value : null
                setDate(date)
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
      </Field>
      <Field className="w-auto flex-auto">
        <FieldLabel htmlFor="time-picker-optional">Time</FieldLabel>
        <Input
          type="time"
          id="time-picker-optional"
          step="1"
          defaultValue="10:30:00"
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  )
}
