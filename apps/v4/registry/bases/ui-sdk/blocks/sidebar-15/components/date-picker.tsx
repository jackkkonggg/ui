import { todayDate } from "@ui-sdk/core/date"

import { Calendar } from "@/registry/bases/ui-sdk/ui/calendar"
import {
  SidebarGroup,
  SidebarGroupContent,
} from "@/registry/bases/ui-sdk/ui/sidebar"

export function DatePicker() {
  return (
    <SidebarGroup className="px-0">
      <SidebarGroupContent>
        <Calendar
          mode="single"
          deselectable
          defaultValue={todayDate().slice(0, 7) + "-12"}
          captionLayout="dropdown"
          className="bg-transparent [--cell-size:2.1rem]"
        />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
