"use client"

import { useEffect, useRef, useState, type ReactElement } from "react"

export type CopyButtonProps = {
  onCopy: () => void | Promise<unknown>
  duration?: number
  onError?: (error: unknown) => void
  children: (state: {
    copied: boolean
    pending: boolean
    copy: () => void
  }) => ReactElement
}

/** Also supports a new value produced by the same action, such as regenerating an invite link. */
export function useCopyFeedback({
  duration = 1600,
  onError,
}: Pick<CopyButtonProps, "duration" | "onError"> = {}) {
  const [state, setState] = useState<"idle" | "pending" | "copied">("idle")
  const attempt = useRef(0)
  const reset = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      attempt.current++
      window.clearTimeout(reset.current)
    }
  }, [])

  async function copy(onCopy: CopyButtonProps["onCopy"]) {
    const current = ++attempt.current
    window.clearTimeout(reset.current)
    setState("pending")
    try {
      await onCopy()
    } catch (error) {
      if (current !== attempt.current) return
      setState("idle")
      onError?.(error)
      return
    }
    if (current !== attempt.current) return
    setState("copied")
    reset.current = window.setTimeout(() => setState("idle"), duration)
  }

  return {
    copied: state === "copied",
    pending: state === "pending",
    copy,
  }
}

export function CopyButton({
  onCopy,
  duration,
  onError,
  children,
}: CopyButtonProps) {
  const { copy, copied, pending } = useCopyFeedback({ duration, onError })
  return children({ copied, pending, copy: () => void copy(onCopy) })
}
