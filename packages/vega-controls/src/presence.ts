import { useState } from "react"

/**
 * Keeps a closing overlay mounted until its exit motion ends: `mounted`
 * stays true after `open` turns false until `exited` is called; `leaving` tells the panel to run its exit. Reopening
 * during the exit keeps the same panel and runs its entrance again. The change is read from `open` as it renders, so
 * a controlled overlay closed by its owner leaves the same way.
 */
export function usePresence(open: boolean) {
  const [seen, setSeen] = useState({ open, exiting: false })
  if (seen.open !== open) setSeen({ open, exiting: !open })
  return {
    mounted: open || seen.exiting,
    leaving: !open,
    exited: () =>
      setSeen((current) =>
        current.open ? current : { open: false, exiting: false }
      ),
  }
}
