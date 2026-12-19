"use client"

import * as React from "react"
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { cn } from "cn"

import { MorphIcon } from "@/registry/bases/ui-sdk/ui/morph-icon"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      className={cn(
        "cn-checkbox vega-tint peer relative shrink-0 outline-none after:absolute after:-inset-1 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxIndicator className="cn-checkbox-indicator vega-choice-mark grid place-content-center text-current">
        {({ indeterminate }) => (
          <MorphIcon name="minus-check" active={!indeterminate} />
        )}
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox }
