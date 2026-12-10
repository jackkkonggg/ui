"use client"

import { addDays, todayDate, weekday } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarCustomDays() {
  const start = `${todayDate().slice(0, 4)}-12-08`

  return (
    <Card className="mx-auto w-full max-w-[360px] p-0">
      <CardContent className="@container p-0">
        <Calendar
          mode="range"
          defaultValue={[start, addDays(start, 10)]}
          months={1}
          captionLayout="dropdown"
          className="mx-auto [--cell-size:min(2.5rem,calc((100cqi-1.5rem)/7))] md:[--cell-size:min(3rem,calc((100cqi-1.5rem)/7))] @max-[18rem]:px-1 @max-[18rem]:[&_[data-slot=select-trigger]]:px-1"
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
