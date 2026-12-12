"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/ssr"
import { formatDate } from "@ui-sdk/core/date"
import { cn } from "cn"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/ui-sdk/ui/popover"

export default function DatePickerDemo() {
  const [date, setDate] = React.useState<string | null>(null)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant={"outline"}
            className={cn(
              "w-full max-w-60 justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          />
        }
      >
        <CalendarIcon />
        {date ? (
          formatDate(date, "en-US", { dateStyle: "long" })
        ) : (
          <span>Pick a date</span>
        )}
      </PopoverTrigger>
      <PopoverContent
        initialFocus='[data-slot="calendar-day"][tabindex="0"]'
        className="w-auto p-0"
        align="start"
      >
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
