import { Calendar } from "@/styles/ui-sdk-vega/ui/calendar"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export function CalendarMultiple() {
  return (
    <Card className="mx-auto w-fit p-0">
      <CardContent className="p-0">
        <Calendar mode="multiple" />
      </CardContent>
    </Card>
  )
}
