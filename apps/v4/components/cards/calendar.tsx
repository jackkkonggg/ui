"use client"

import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CardsCalendar() {
  return (
    <Card className="hidden max-w-[260px] p-0 sm:flex">
      <CardContent className="p-0">
        <Calendar
          months={1}
          mode="range"
          defaultMonth="2025-06-05"
          defaultValue={["2025-06-05", "2025-06-13"]}
        />
      </CardContent>
    </Card>
  )
}
