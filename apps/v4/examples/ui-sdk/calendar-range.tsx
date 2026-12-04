"use client"

import { addDays, todayDate } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"

export function CalendarRange() {
  const start = `${todayDate().slice(0, 4)}-01-12`

  return (
    <Calendar
      mode="range"
      defaultValue={[start, addDays(start, 30)]}
      months={2}
      className="rounded-lg border"
    />
  )
}
