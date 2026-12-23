import { useState } from "react"

import type { OpenStateProps } from "./overlay.types"

/**
 * An overlay's open state, controlled when `open` is set and kept here otherwise. `setOpen` always reports the
 * request through `onOpenChange`; it changes the kept state only for an uncontrolled overlay.
 */
export function useOpenState({
  open,
  defaultOpen = false,
  onOpenChange,
}: OpenStateProps) {
  const [kept, setKept] = useState(defaultOpen)
  const controlled = open !== undefined
  const current = controlled ? open : kept
  function setOpen(next: boolean) {
    if (!controlled) setKept(next)
    onOpenChange?.(next)
  }
  return [current, setOpen] as const
}
