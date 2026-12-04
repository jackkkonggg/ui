"use client"

import { toast } from "@/registry/bases/ui-sdk/ui/toast"
import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ToastSimple() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        toast({
          description: "Your message has been sent.",
        })
      }}
    >
      Show Toast
    </Button>
  )
}
