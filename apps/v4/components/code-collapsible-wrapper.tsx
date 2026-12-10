"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Separator } from "@/styles/ui-sdk-vega/ui/separator"

export function CodeCollapsibleWrapper({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const codeId = React.useId()
  const [isOpened, setIsOpened] = React.useState(false)

  return (
    <div
      data-code-disclosure=""
      className={cn("group/collapsible relative md:-mx-1", className)}
      {...props}
    >
      <div className="absolute top-1.5 right-9 z-10 flex items-center">
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={isOpened}
          aria-controls={codeId}
          onClick={() => setIsOpened((opened) => !opened)}
          className="h-7 rounded-md px-2 text-muted-foreground"
        >
          {isOpened ? "Collapse" : "Expand"}
        </Button>
        <Separator orientation="vertical" className="mx-1.5 h-4!" />
      </div>
      <div
        id={codeId}
        data-state={isOpened ? "open" : "closed"}
        className="relative mt-6 overflow-hidden data-[state=closed]:max-h-64 data-[state=closed]:[content-visibility:auto] [&>figure]:mt-0 [&>figure]:md:mx-0!"
      >
        {children}
      </div>
      {!isOpened && (
        <Button
          variant="ghost"
          tabIndex={-1}
          aria-hidden
          onClick={() => setIsOpened(true)}
          className="absolute inset-x-0 -bottom-2 flex h-20 items-center justify-center rounded-b-lg border-0 bg-gradient-to-b from-code/70 to-code text-sm text-muted-foreground"
        >
          Expand
        </Button>
      )}
    </div>
  )
}
