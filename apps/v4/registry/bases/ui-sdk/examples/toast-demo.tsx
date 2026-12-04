"use client"

import { toast } from "@/registry/bases/ui-sdk/ui/toast"
import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ToastDemo() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        toast({
          title: "Scheduled: Catch up",
          description: "Friday, February 10, 2023 at 5:57 PM",
          action: { label: "Undo", dismiss: true },
        })
      }}
    >
      Add to calendar
    </Button>
  )
}
