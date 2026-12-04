"use client"

import * as React from "react"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/styles/ui-sdk-vega/ui/hover-card"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

interface TopPSelectorProps {
  defaultValue: React.ComponentProps<typeof Slider>["defaultValue"]
}

export function TopPSelector({ defaultValue }: TopPSelectorProps) {
  const [value, setValue] = React.useState(defaultValue)

  return (
    <div className="grid gap-2 pt-2">
      <HoverCard delay={200}>
        <HoverCardTrigger render={<div className="grid gap-4" />}>
          <div className="flex items-center justify-between">
            <Label htmlFor="top-p">Top P</Label>
            <span className="w-12 rounded-md border border-transparent px-2 py-0.5 text-right text-sm text-muted-foreground hover:border-border">
              {value}
            </span>
          </div>
          <Slider
            id="top-p"
            max={1}
            defaultValue={value}
            step={0.1}
            onValueChange={setValue}
            aria-label="Top P"
          />
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          className="w-[260px] text-sm"
          side="left"
        >
          Control diversity via nucleus sampling: 0.5 means half of all
          likelihood-weighted options are considered.
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}
