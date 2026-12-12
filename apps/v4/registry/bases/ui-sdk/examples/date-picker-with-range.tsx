"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/ssr"
import { addDays, formatDateRange } from "@ui-sdk/core/date"
import { cn } from "cn"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/ui-sdk/ui/popover"

export default function DatePickerWithRange({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const start = "2022-01-20"
  const [date, setDate] = React.useState<string[] | null>([
    start,
    addDays(start, 20),
  ])

  return (
    <div className={cn("grid w-full max-w-[300px] gap-2", className)}>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              id="date"
              variant={"outline"}
              className={cn(
                "justify-start text-left font-normal",
                !date && "text-muted-foreground"
              )}
            />
          }
        >
          <CalendarIcon />
          {date ? (
            formatDateRange(date[0], date[1], "en-US", { dateStyle: "medium" })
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
            mode="range"
            value={date}
            onValueChange={(value) =>
              setDate(Array.isArray(value) ? value : null)
            }
            months={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
