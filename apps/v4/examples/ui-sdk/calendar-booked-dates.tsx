"use client"

import { todayDate } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarBookedDates() {
  const bookedDates = {
    from: `${todayDate().slice(0, 4)}-01-12`,
    to: `${todayDate().slice(0, 4)}-01-26`,
  }

  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          mode="single"
          deselectable
          defaultValue={`${todayDate().slice(0, 4)}-01-06`}
          unavailable={bookedDates}
        />
      </CardContent>
    </Card>
  )
}
