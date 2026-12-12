"use client"

import * as React from "react"
import { CaretDownIcon as ChevronDownIcon } from "@phosphor-icons/react/dist/ssr"
import { formatDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function DatePickerDemo() {
  const [date, setDate] = React.useState<string | null>(null)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant={"outline"}
            data-empty={!date}
            className="w-full max-w-[212px] justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
          />
        }
      >
        {date ? (
          formatDate(date, "en-US", { dateStyle: "long" })
        ) : (
          <span>Pick a date</span>
        )}
        <ChevronDownIcon data-icon="inline-end" />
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
  )
}
