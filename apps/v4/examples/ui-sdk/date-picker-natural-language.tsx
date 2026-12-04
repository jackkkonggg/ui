"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/dist/ssr"
import { formatDate, toISODate } from "@ui-sdk/core/date"
import { parseDate } from "chrono-node"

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

export function DatePickerNaturalLanguage() {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState("In 2 days")
  const [date, setDate] = React.useState<string | null>(
    toISODate(parseDate(value)) ?? null
  )

  return (
    <Field className="mx-auto max-w-xs">
      <FieldLabel htmlFor="date-optional">Schedule Date</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="date-optional"
          value={value}
          placeholder="Tomorrow or next week"
          onChange={(e) => {
            setValue(e.target.value)
            const date = toISODate(parseDate(e.target.value))
            if (date) {
              setDate(date)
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
              sideOffset={8}
            >
              <Calendar
                mode="single"
                deselectable
                value={date}
                captionLayout="dropdown"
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
      <div className="px-1 text-sm text-muted-foreground">
        Your post will be published on{" "}
        <span className="font-medium">{dateLabel(date)}</span>.
      </div>
    </Field>
  )
}
