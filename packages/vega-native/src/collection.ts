import React, { use, useLayoutEffect, useMemo, useRef, useState } from "react"

/**
 * The items a compound component's parts register, in the order they render, so a root can run a shared vega-ui model
 * over parts it doesn't render itself. Web hosts sort registered elements by document order; native has no document,
 * so parts register from a layout effect, which React runs in tree order for parts that mount together. A part that
 * mounts later can't know where it sits, so the root remounts its parts (`generation` keys them) to register again in
 * order.
 *
 * Entries hold plain data, compared field by field, so a re-render that changes nothing doesn't publish a new list.
 * Callbacks such as `onSelect` live beside the entries and change without publishing.
 */
export type Collection<T> = {
  items: readonly T[]
  /** Key the parts' subtree with this, so a late insertion remounts it and the parts register again in order. */
  generation: number
  registry: Registry<T>
  /** The latest callback a part registered for `id`. */
  handler: (id: string) => (() => void) | undefined
}

type Registry<T> = {
  set(id: string, item: T, handler?: () => void): void
  remove(id: string): void
}

function sameFields<T>(a: T, b: T) {
  if (a === b) return true
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false
  const keys = Object.keys(a) as (keyof T)[]
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  )
}

export function useCollection<T>(): Collection<T> {
  const entries = useRef(new Map<string, T>())
  const handlers = useRef(new Map<string, () => void>())
  const [items, setItems] = useState<readonly T[]>([])
  const [generation, setGeneration] = useState(0)
  const registry = useMemo(() => {
    let settled = false,
      scheduled = false
    function publish() {
      if (scheduled) return
      scheduled = true
      // Parts that mount together all register before this runs, so they publish as one list.
      queueMicrotask(() => {
        scheduled = false
        settled = true
        setItems([...entries.current.values()])
      })
    }
    return {
      set(id: string, item: T, handler?: () => void) {
        if (handler) handlers.current.set(id, handler)
        const known = entries.current.get(id)
        if (known !== undefined && sameFields(known, item)) return
        if (known === undefined && settled) {
          settled = false
          entries.current = new Map()
          setGeneration((count) => count + 1)
          return
        }
        entries.current.set(id, item)
        publish()
      },
      remove(id: string) {
        handlers.current.delete(id)
        if (entries.current.delete(id)) publish()
      },
    }
  }, [])
  return {
    items,
    generation,
    registry,
    handler: (id) => handlers.current.get(id),
  }
}

/** Registers `item` under `id` with the nearest collection for as long as the part is mounted. */
export function useCollectionItem<T>(
  registry: Registry<T> | null | undefined,
  id: string,
  item: T,
  handler?: () => void
) {
  useLayoutEffect(() => {
    registry?.set(id, item, handler)
  })
  useLayoutEffect(() => () => registry?.remove(id), [registry, id])
}

/** Reads a required compound-component context, naming the part and its root when it's missing. */
export function useRequired<T>(
  context: React.Context<T | null>,
  part: string,
  root: string
): T {
  const value = use(context)
  if (!value) throw new Error(`${part} must be inside ${root}.`)
  return value
}
