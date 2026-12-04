"use client"

import { CheckIcon } from "@phosphor-icons/react/ssr"
import * as React from "react"
import {
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { cn } from "cn"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      className={cn(
        "cn-checkbox peer relative shrink-0 outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <CheckboxIndicator className="cn-checkbox-indicator grid place-content-center text-current transition-none">
        <CheckIcon />
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox }
