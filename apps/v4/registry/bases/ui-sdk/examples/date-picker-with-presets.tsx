"use client"

import * as React from "react"
import { CalendarBlankIcon as CalendarIcon } from "@phosphor-icons/react/ssr"
import { addDays, formatDate, todayDate } from "@ui-sdk/core/date"
import { cn } from "cn"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/ui-sdk/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/ui-sdk/ui/select"

export default function DatePickerWithPresets() {
  const [date, setDate] = React.useState<string | null>(null)

  const [month, setMonth] = React.useState(todayDate().slice(0, 7))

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
        align="start"
        className="flex w-auto flex-col space-y-2 p-2"
      >
        <Select
          onValueChange={(value) => {
            if (value === null) return
            const next = addDays(todayDate(), Number(value))
            setDate(next)
            setMonth(next.slice(0, 7))
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectItem value="0">Today</SelectItem>
            <SelectItem value="1">Tomorrow</SelectItem>
            <SelectItem value="3">In 3 days</SelectItem>
            <SelectItem value="7">In a week</SelectItem>
          </SelectContent>
        </Select>
        <div className="rounded-md border">
          <Calendar
            mode="single"
            deselectable
            month={month}
            onMonthChange={setMonth}
            value={date}
            onValueChange={(value) =>
              setDate(typeof value === "string" ? value : null)
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
