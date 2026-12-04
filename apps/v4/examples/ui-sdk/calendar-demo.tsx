"use client"

import { format } from "date-fns"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"

export default function CalendarDemo() {
  return (
    <Calendar
      mode="single"
      defaultValue={format(new Date(), "yyyy-MM-dd")}
      className="rounded-lg border"
      captionLayout="dropdown"
    />
  )
}
