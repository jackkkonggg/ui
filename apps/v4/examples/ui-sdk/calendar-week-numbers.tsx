"use client"

import { todayDate } from "@ui-sdk/core/date"
import { getWeek, parseISO } from "date-fns"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarWeekNumbers() {
  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          mode="single"
          deselectable
          defaultValue={`${todayDate().slice(0, 4)}-01-12`}
          weekStartsOn={0}
          renderWeekNumber={(start) => getWeek(parseISO(start))}
        />
      </CardContent>
    </Card>
  )
}
