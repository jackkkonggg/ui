"use client"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { toast } from "@/styles/ui-sdk-vega/ui/toast"

export function ToastDemo() {
  function showToast() {
    toast({
      title: "Event created",
      description: "Sunday, December 3 at 9:00 AM",
      action: { label: "Undo", dismiss: true },
    })
  }

  return (
    <Button variant="outline" onClick={showToast}>
      Show Toast
    </Button>
  )
}
