"use client"

import * as React from "react"
import {
  CheckIcon as IconCheck,
  CopyIcon as IconCopy,
} from "@phosphor-icons/react/ssr"

import { trackEvent, type Event } from "@/lib/events"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/styles/ui-sdk-vega/ui/tooltip"

export function ChartCopyButton({
  event,
  name,
  code,
  ...props
}: {
  event: Event["name"]
  name: string
  code: string
} & React.ComponentProps<typeof Button>) {
  const [hasCopied, setHasCopied] = React.useState(false)

  React.useEffect(() => {
    setTimeout(() => {
      setHasCopied(false)
    }, 2000)
  }, [hasCopied])

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => {
              navigator.clipboard.writeText(code)
              trackEvent({
                name: event,
                properties: {
                  name,
                },
              })
              setHasCopied(true)
            }}
            {...props}
          />
        }
      >
        <span className="sr-only">Copy</span>
        {hasCopied ? <IconCheck /> : <IconCopy />}
      </TooltipTrigger>
      <TooltipContent className="bg-black text-white">Copy code</TooltipContent>
    </Tooltip>
  )
}
