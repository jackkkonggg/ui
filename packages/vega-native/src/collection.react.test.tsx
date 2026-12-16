// @vitest-environment jsdom
import React, { StrictMode, useState } from "react"
import { act } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  type Collection,
} from "./collection"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const Root = React.createContext<Collection<string> | null>(null)
let seen: readonly string[] = []

function List({ children }: { children?: React.ReactNode }) {
  const collection = useCollection<string>()
  seen = collection.items
  return (
    <Root value={collection}>
      <CollectionScope collection={collection}>{children}</CollectionScope>
    </Root>
  )
}

function Item({ id }: { id: string }) {
  useCollectionItem(React.use(Root)?.registry, id, id)
  return null
}

let setOrder: (order: string[]) => void = () => {}
/** Holds its own order, so it re-renders its items without the root. */
function Sorter({ initial }: { initial: string[] }) {
  const [order, set] = useState(initial)
  setOrder = set
  return order.map((id) => <Item key={id} id={id} />)
}

let container: HTMLDivElement
let root: ReturnType<typeof createRoot> | undefined
afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  container?.remove()
})

async function mount(node: React.ReactNode) {
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
  await act(async () => root!.render(node))
}

for (const strict of [false, true]) {
  const wrap = (node: React.ReactNode) =>
    strict ? <StrictMode>{node}</StrictMode> : node

  describe(`collection under React${strict ? " in StrictMode" : ""}`, () => {
    it("lists parts in the order they render", async () => {
      await mount(
        wrap(
          <List>
            <Item id="a" />
            <Item id="b" />
            <Item id="c" />
          </List>
        )
      )
      expect(seen).toEqual(["a", "b", "c"])
    })

    it("places a conditional part where it renders and drops it when it goes", async () => {
      const tree = (show: boolean) =>
        wrap(
          <List>
            <Item id="a" />
            {show && <Item id="b" />}
            <Item id="c" />
          </List>
        )
      await mount(tree(false))
      expect(seen).toEqual(["a", "c"])
      await act(async () => root!.render(tree(true)))
      expect(seen).toEqual(["a", "b", "c"])
      await act(async () => root!.render(tree(false)))
      expect(seen).toEqual(["a", "c"])
    })

    it("follows parts that a child component reorders without the root", async () => {
      await mount(
        wrap(
          <List>
            <Sorter initial={["a", "b", "c"]} />
          </List>
        )
      )
      expect(seen).toEqual(["a", "b", "c"])
      await act(async () => setOrder(["c", "a", "b"]))
      expect(seen).toEqual(["c", "a", "b"])
    })

    it("settles when parts render outside their scope", async () => {
      await mount(
        wrap(
          <UnscopedList>
            <Sorter initial={["a", "b", "c"]} />
          </UnscopedList>
        )
      )
      await act(async () => setOrder(["c", "a", "b"]))
      const before = unscopedRenders
      await act(async () => {})
      expect(unscopedRenders).toBe(before)
    })
  })
}

let unscopedRenders = 0
/** A root whose parts sit outside `CollectionScope`, as a misplaced part would. */
function UnscopedList({ children }: { children?: React.ReactNode }) {
  const collection = useCollection<string>()
  unscopedRenders++
  return <Root value={collection}>{children}</Root>
}
