"use client"

import {
  LockSimpleIcon as SquareLock01Icon,
  LockSimpleOpenIcon as SquareUnlock01Icon,
} from "@phosphor-icons/react/ssr"
import { cn } from "cn"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  useLocks,
  type LockableParam,
} from "@/app/(app)/(typeset)/hooks/use-locks"

export function LockButton({
  param,
  className,
}: {
  param: LockableParam
  className?: string
}) {
  const { isLocked, toggleLock } = useLocks()
  const locked = isLocked(param)
  const LockIcon = locked ? SquareLock01Icon : SquareUnlock01Icon

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      title={locked ? "Unlock" : "Lock"}
      aria-label={locked ? "Unlock" : "Lock"}
      onClick={() => toggleLock(param)}
      data-locked={locked}
      className={cn(
        "flex size-5 cursor-pointer items-center justify-center rounded opacity-0 ring-foreground/60 transition-opacity outline-none group-focus-within/picker:opacity-100 group-hover/picker:opacity-100 focus:opacity-100 focus-visible:ring-1 data-[locked=true]:opacity-100 max-md:hidden pointer-coarse:hidden",
        className
      )}
    >
      <LockIcon strokeWidth={2} className="size-5 text-foreground" />
    </Button>
  )
}
