"use client"

import * as React from "react"
import { CheckIcon, CopyIcon as Copy } from "@phosphor-icons/react/ssr"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Input } from "@/styles/ui-sdk-vega/ui/input"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"
import { toast } from "@/styles/ui-sdk-vega/ui/toast"

import { type PlaygroundSettings } from "../data/playground-settings"

export function PresetShare({ settings }: { settings: PlaygroundSettings }) {
  const [link, setLink] = React.useState("")
  const { isCopied, copyToClipboard } = useCopyToClipboard()

  return (
    <Popover
      onOpenChange={(open) => {
        if (!open) return
        const url = new URL(window.location.href)
        url.hash = new URLSearchParams({
          preset: JSON.stringify(settings),
        }).toString()
        setLink(url.href)
      }}
    >
      <PopoverTrigger render={<Button variant="secondary" />}>
        Share
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="flex w-[min(32.5rem,calc(100vw-2rem))] flex-col gap-4"
      >
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h3 className="text-lg font-semibold">Share preset</h3>
          <p className="text-sm text-muted-foreground">
            Anyone with this link can open a copy of the current prompt and
            settings.
          </p>
        </div>
        <div className="relative flex-1">
          <Label htmlFor="link" className="sr-only">
            Link
          </Label>
          <Input id="link" value={link} readOnly className="pr-10" />
          <Button
            type="button"
            onClick={async () => {
              if (!(await copyToClipboard(link)))
                toast.error(
                  "Could not copy the link. Select it to copy manually."
                )
            }}
            size="icon-sm"
            variant="ghost"
            className="absolute inset-y-0 right-1 my-auto"
          >
            <span className="sr-only">Copy</span>
            {isCopied ? (
              <CheckIcon className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
