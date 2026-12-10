"use client"

import * as React from "react"

import { Progress } from "@/styles/ui-sdk-vega/ui/progress"
import { Slider } from "@/styles/ui-sdk-vega/ui/slider"

export function ProgressControlled() {
  const [value, setValue] = React.useState(50)

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={value} className="w-full" />
      <Slider
        aria-label="Progress"
        value={value}
        onValueChange={(value) => setValue(value as number)}
        min={0}
        max={100}
        step={1}
      />
    </div>
  )
}
