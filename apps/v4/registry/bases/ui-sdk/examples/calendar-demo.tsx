"use client"

import { todayDate } from "@ui-sdk/core/date"

import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"

export default function CalendarDemo() {
  return (
    <Calendar
      mode="single"
      deselectable
      defaultValue={todayDate()}
      className="rounded-md border shadow-sm"
      captionLayout="dropdown"
    />
  )
}
