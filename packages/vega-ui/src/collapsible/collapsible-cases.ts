import { collapsibleKey } from "./collapsible-model"

export type CollapsibleKeyCase = Readonly<{
  name: string
  open: boolean
  disabled?: boolean
  keys: readonly string[]
  /** Open state after the keys. */
  expected: boolean
  /** Every `onOpenChange` call, in order. */
  changes: readonly boolean[]
}>

/** Replays a case through the model. */
export function replayCollapsibleCase(c: CollapsibleKeyCase): {
  open: boolean
  changes: boolean[]
} {
  let open = c.open
  const changes: boolean[] = []
  for (const k of c.keys) {
    const next = collapsibleKey(open, k, { disabled: c.disabled })
    if (next === undefined) continue
    open = next
    changes.push(next)
  }
  return { open, changes }
}
