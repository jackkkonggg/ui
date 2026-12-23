import { useEffect, useEffectEvent } from "react"

/**
 * Calls `onElapsed` once `active` has held for `delayMs`; turning `active` off first cancels it. Both platforms use
 * it: react-strict-dom reports no transition end on React Native, so a timer on the transition's own token is the
 * one signal both renderers share. Effects live in framework files only.
 */
export function useAfter(
  active: boolean,
  delayMs: number,
  onElapsed: () => void
) {
  const elapsed = useEffectEvent(onElapsed)
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => elapsed(), delayMs)
    return () => clearTimeout(timer)
  }, [active, delayMs])
}
