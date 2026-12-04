"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/ssr"
import { cn } from "cn"
import { format } from "date-fns"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar-day-picker"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/ui-sdk/ui/popover"

export default function DatePickerDemo() {
  const [date, setDate] = React.useState<Date>()

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant={"outline"}
            className={cn(
              "w-[240px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          />
        }
      >
        <CalendarIcon />
        {date ? format(date, "PPP") : <span>Pick a date</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}
