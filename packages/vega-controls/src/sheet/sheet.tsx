"use client"

import { useEffectEvent, useRef, useState } from "react"

import { useHeld } from "../framework/use-held"
import { loadSheet } from "./sheet-trigger"
import type { SheetProps } from "./sheet.types"

export type { SheetProps }

/**
 * Closed sheets are common on a page. Load the drawer on first open and keep it through exits
 * and later opens. A direct import avoids the delay Suspense adds after the code arrives.
 */
export function Sheet(props: SheetProps) {
  const [body, setBody] = useState<Awaited<ReturnType<typeof loadSheet>>>()
  const [failure, setFailure] = useState<Error>()
  const opening = useRef(false)
  const escape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return
    event.preventDefault()
    event.stopPropagation()
    if (props.dismissible !== false) props.onOpenChange?.(false)
  })

  useHeld(body ? null : Boolean(props.open), (open) => {
    if (!open) {
      // If the caller closed it before the drawer mounted, there is no exit animation to await.
      if (opening.current) props.onExited?.()
      opening.current = false
      return
    }
    opening.current = true
    let active = true
    void loadSheet().then(
      (loaded) => {
        if (active) setBody(loaded)
      },
      (reason: unknown) => {
        if (active)
          setFailure(
            reason instanceof Error ? reason : new Error(String(reason))
          )
      }
    )
    document.addEventListener("keydown", escape, true)
    return () => {
      active = false
      document.removeEventListener("keydown", escape, true)
    }
  })
  if (failure) throw failure
  return body ? <body.SheetBody {...props} /> : null
}
