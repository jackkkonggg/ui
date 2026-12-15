"use client"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { toast } from "@/registry/bases/ui-sdk/ui/toast"

export default function ToastDestructive() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        toast({
          type: "error",
          title: "Uh oh! Something went wrong.",
          description: "There was a problem with your request.",
          action: { label: "Try again", dismiss: true },
        })
      }}
    >
      Show Toast
    </Button>
  )
}
