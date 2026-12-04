"use client"

import { toast } from "@/registry/bases/ui-sdk/ui/toast"
import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ToastWithTitle() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        toast({
          title: "Uh oh! Something went wrong.",
          description: "There was a problem with your request.",
        })
      }}
    >
      Show Toast
    </Button>
  )
}
