import { useEffect, useEffectEvent } from "react"

/**
 * Holds what `attach` opens for as long as `key` stays the same and not null: a new key releases the old hold before
 * opening the next, and unmounting releases the last. Views bind a model's lifetime through it (a sleep timer to its
 * player, a countdown machine to the play state). Effects live in framework files only.
 */
export function useHeld<Key>(
  key: Key | null,
  attach: (key: Key) => (() => void) | void
) {
  const open = useEffectEvent(attach)
  useEffect(() => {
    if (key === null) return undefined
    return open(key) ?? undefined
  }, [key])
}
