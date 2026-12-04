"use client"

import { addDays, todayDate, weekday } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarCustomDays() {
  const start = `${todayDate().slice(0, 4)}-12-08`

  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          mode="range"
          defaultValue={[start, addDays(start, 10)]}
          months={1}
          captionLayout="dropdown"
          className="[--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
          renderDay={({ date, label, outside }) => (
            <>
              {label}
              {!outside && (
                <span>{[0, 6].includes(weekday(date)) ? "$120" : "$100"}</span>
              )}
            </>
          )}
        />
      </CardContent>
    </Card>
  )
}
