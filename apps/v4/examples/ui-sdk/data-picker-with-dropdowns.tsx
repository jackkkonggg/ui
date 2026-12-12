"use client"

import * as React from "react"
import { CaretDownIcon as ChevronDownIcon } from "@phosphor-icons/react/dist/ssr"
import { formatDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DataPickerWithDropdowns() {
  const [date, setDate] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)

  return (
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
          <ChevronDownIcon className="ml-auto" />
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
  )
}
