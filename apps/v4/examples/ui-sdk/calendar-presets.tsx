"use client"

import * as React from "react"
import { addDays, todayDate } from "@ui-sdk/core/date"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent, CardFooter } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarWithPresets() {
  const [date, setDate] = React.useState<string | null>(
    `${todayDate().slice(0, 4)}-02-12`
  )
  const [currentMonth, setCurrentMonth] = React.useState(
    todayDate().slice(0, 7)
  )

  return (
    <Card className="mx-auto w-full max-w-[300px]" size="sm">
      <CardContent className="@container">
        <Calendar
          mode="single"
          deselectable
          value={date}
          onValueChange={(value) =>
            setDate(typeof value === "string" ? value : null)
          }
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          fixedWeeks
          className="p-0 [--cell-size:min(2.375rem,calc(100cqi/7))]"
        />
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t">
        {[
          { label: "Today", value: 0 },
          { label: "Tomorrow", value: 1 },
          { label: "In 3 days", value: 3 },
          { label: "In a week", value: 7 },
          { label: "In 2 weeks", value: 14 },
        ].map((preset) => (
          <Button
            key={preset.value}
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              const newDate = addDays(todayDate(), preset.value)
              setDate(newDate)
              setCurrentMonth(newDate.slice(0, 7))
            }}
          >
            {preset.label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  )
}
