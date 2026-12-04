"use client"

import { todayDate } from "@ui-sdk/core/date"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"

export default function CalendarDemo() {
  return (
    <Calendar
      mode="single"
      defaultValue={todayDate()}
      className="rounded-lg border"
      captionLayout="dropdown"
    />
  )
}
