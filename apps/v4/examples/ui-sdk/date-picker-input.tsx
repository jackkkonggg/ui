"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/dist/ssr"
import { formatDate, parseDate } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/styles/ui-sdk-vega/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

function dateLabel(date: string | null) {
  return date
    ? formatDate(date, "en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : ""
}

export function DatePickerInput() {
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<string | null>("2025-06-01")
  const [month, setMonth] = React.useState("2025-06")
  const [value, setValue] = React.useState(dateLabel(date))

  return (
    <Field className="mx-auto w-full max-w-48">
      <FieldLabel htmlFor="date-required">Subscription Date</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="date-required"
          value={value}
          placeholder="June 01, 2025"
          onChange={(e) => {
            const date = parseDate(e.target.value, "en-US")
            setValue(e.target.value)
            if (date) {
              setDate(date)
              setMonth(date.slice(0, 7))
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setOpen(true)
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <InputGroupButton
                  id="date-picker"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Select date"
                />
              }
            >
              <CalendarIcon />
              <span className="sr-only">Select date</span>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto overflow-hidden p-0"
              align="end"
              alignOffset={-8}
              sideOffset={10}
            >
              <Calendar
                mode="single"
                deselectable
                value={date}
                month={month}
                onMonthChange={setMonth}
                onValueChange={(value) => {
                  const date = typeof value === "string" ? value : null
                  setDate(date)
                  setValue(dateLabel(date))
                  setOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}
