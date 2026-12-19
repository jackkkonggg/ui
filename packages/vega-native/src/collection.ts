import React, {
  createContext,
  use,
  useLayoutEffect,
  useMemo,
  useReducer,
  useState,
} from "react"

/**
 * The items a compound component's parts register, in the order they render, so a root can run a shared vega-ui model
 * over parts it doesn't render itself. Web hosts sort registered elements by document order; native has no document,
 * so order comes from React's commit order instead: each root render opens a pass, `CollectionScope` makes every part
 * under it re-render with that pass, the parts' layout effects register in tree order, and the root's own layout effect
 * (which runs after its descendants') closes the pass and publishes the list. Parts never remount to register. Parts
 * that re-render without the root, like items a parent component sorts, ask the root for a pass when they come back in
 * a different order.
 *
 * Entries hold plain data, compared field by field, so a re-render that changes nothing doesn't publish a new list.
 * Callbacks such as `onSelect` live beside the entries and change without publishing.
 */
export type Collection<T> = {
  items: readonly T[]
  registry: Registry<T>
  /** The latest callback a part registered for `id`. */
  handler: (id: string) => (() => void) | undefined
  /** This root render's pass; `CollectionScope` hands it to the parts. */
  pass: Pass
}

type Pass = object

export type Registry<T> = {
  set(id: string, item: T, handler: (() => void) | undefined, pass?: Pass): void
  remove(id: string): void
  finish(pass: Pass): void
}

type List<T> = { ids: readonly string[]; items: readonly T[] }

function sameFields<T>(a: T, b: T) {
  if (a === b) return true
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false
  const keys = Object.keys(a) as (keyof T)[]
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(a[key], b[key]))
  )
}

function sameList<T>(a: List<T>, b: List<T>) {
  return (
    a.ids.length === b.ids.length &&
    a.ids.every((id, index) => id === b.ids[index]) &&
    a.items.every((item, index) => item === b.items[index])
  )
}

/** Creates the registry a root's parts register with. Exported for tests; components use `useCollection`. */
export function createRegistry<T>(
  publish: (list: List<T>) => void,
  refresh: () => void
): Registry<T> {
  const entries = new Map<string, T>()
  let order: readonly string[] = []
  let open: Pass | undefined
  let finished: Pass | undefined
  let seen: string[] = []
  let published: List<T> = { ids: [], items: [] }
  // Known parts that re-rendered outside a root pass in the current commit, in the order their effects ran.
  let rerendered: string[] | undefined

  function listFrom(ids: readonly string[]): List<T> {
    const kept = ids.filter((id) => entries.has(id))
    return { ids: kept, items: kept.map((id) => entries.get(id)!) }
  }
  function republish() {
    const next = listFrom(order)
    order = next.ids
    if (sameList(published, next)) return
    published = next
    publish(next)
  }

  return {
    set(id, item, _handler, pass) {
      const known = entries.get(id)
      const changed = known === undefined || !sameFields(known, item)
      if (changed) entries.set(id, item)
      if (pass && pass !== finished) {
        // A root render's pass: record where this part sits; the root publishes when the pass closes.
        if (pass !== open) {
          open = pass
          seen = []
        }
        if (!seen.includes(id)) seen.push(id)
        return
      }
      // The part re-rendered without its root. A new part asks the root for a pass to find its place.
      if (known === undefined) return refresh()
      if (changed) republish()
      // A part outside `CollectionScope` never joins a pass, so a root pass couldn't place it and would only repeat.
      if (!pass) return
      // Several known parts re-rendering together, say under a parent that sorts them, may have moved. Their effects
      // run in tree order within one commit, so if that order disagrees with the list, a root pass settles it.
      if (!rerendered) {
        rerendered = []
        queueMicrotask(() => {
          const ids = rerendered!
          rerendered = undefined
          const places = ids.map((x) => order.indexOf(x)).filter((x) => x >= 0)
          if (
            places.some(
              (place, index) => index > 0 && place < places[index - 1]!
            )
          )
            refresh()
        })
      }
      rerendered.push(id)
    },
    remove(id) {
      if (entries.delete(id)) republish()
    },
    finish(pass) {
      const registered = open === pass ? seen : []
      finished = pass
      open = undefined
      seen = []
      // Parts that kept their place without re-rendering this pass stay after the ones that did.
      order = [
        ...registered,
        ...order.filter((id) => !registered.includes(id)),
        ...[...entries.keys()].filter(
          (id) => !registered.includes(id) && !order.includes(id)
        ),
      ]
      republish()
    },
  }
}

const empty: List<never> = { ids: [], items: [] }

export function useCollection<T>(): Collection<T> {
  const [list, setList] = useState<List<T>>(empty)
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  const handlers = useMemo(() => new Map<string, () => void>(), [])
  const registry = useMemo(() => {
    const inner = createRegistry<T>(setList, refresh)
    return {
      ...inner,
      set(id: string, item: T, handler?: () => void, pass?: Pass) {
        if (handler) handlers.set(id, handler)
        inner.set(id, item, handler, pass)
      },
      remove(id: string) {
        handlers.delete(id)
        inner.remove(id)
      },
    }
  }, [handlers])
  // A fresh object each render, so every root render opens its own pass.
  const pass: Pass = {}
  useLayoutEffect(() => registry.finish(pass))
  return {
    items: list.items,
    registry,
    handler: (id) => handlers.get(id),
    pass,
  }
}

const Passes = createContext<ReadonlyMap<Registry<never>, Pass> | null>(null)

/**
 * Wraps the subtree a collection's parts render in, so they re-render, and register again in tree order, whenever the
 * root does. Nested scopes keep the outer ones' passes, so a part of an outer collection inside an inner one still
 * follows its own root.
 */
export function CollectionScope<T>({
  collection,
  children,
}: {
  collection: Collection<T>
  children?: React.ReactNode
}) {
  const outer = use(Passes)
  const passes = new Map(outer ?? [])
  passes.set(collection.registry as Registry<never>, collection.pass)
  return React.createElement(Passes.Provider, { value: passes }, children)
}

/** Registers `item` under `id` with the nearest collection for as long as the part is mounted. */
export function useCollectionItem<T>(
  registry: Registry<T> | null | undefined,
  id: string,
  item: T,
  handler?: () => void
) {
  const pass = use(Passes)?.get(registry as Registry<never>)
  useLayoutEffect(() => {
    registry?.set(id, item, handler, pass)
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
