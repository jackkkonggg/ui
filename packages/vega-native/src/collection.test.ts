import { describe, expect, it, vi } from "vitest"

import { createRegistry } from "./collection"

function setup() {
  const published: string[][] = []
  const refresh = vi.fn()
  const registry = createRegistry<string>(
    (list) => published.push([...list.items]),
    refresh
  )
  /** A root render: every part registers with a fresh pass in tree order, then the root closes the pass. */
  function render(...ids: string[]) {
    const pass = {}
    for (const id of ids) registry.set(id, id.toUpperCase(), undefined, pass)
    registry.finish(pass)
    return pass
  }
  return { registry, published, refresh, render }
}

describe("collection registry", () => {
  it("publishes the parts in the order they register", () => {
    const { published, render } = setup()
    render("a", "b", "c")
    expect(published).toEqual([["A", "B", "C"]])
  })

  it("doesn't publish a pass that changes nothing", () => {
    const { published, render } = setup()
    render("a", "b")
    render("a", "b")
    expect(published).toHaveLength(1)
  })

  it("asks the root for a pass when a part mounts on its own, then places it where it renders", () => {
    const { registry, published, refresh, render } = setup()
    const first = render("a", "c")
    registry.set("b", "B", undefined, first)
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(published).toHaveLength(1)
    render("a", "b", "c")
    expect(published.at(-1)).toEqual(["A", "B", "C"])
  })

  it("follows a keyed reorder", () => {
    const { published, render } = setup()
    render("a", "b", "c")
    render("c", "a", "b")
    expect(published.at(-1)).toEqual(["C", "A", "B"])
  })

  it("keeps a part's place when it changes on its own", () => {
    const { registry, published, refresh, render } = setup()
    const pass = render("a", "b", "c")
    registry.set("b", "B2", undefined, pass)
    expect(refresh).not.toHaveBeenCalled()
    expect(published.at(-1)).toEqual(["A", "B2", "C"])
  })

  it("asks the root for a pass when parts re-render on their own in a new order", async () => {
    const { registry, refresh, render } = setup()
    const pass = render("a", "b", "c")
    for (const id of ["c", "a", "b"])
      registry.set(id, id.toUpperCase(), undefined, pass)
    expect(refresh).not.toHaveBeenCalled()
    await Promise.resolve()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it("doesn't ask for a pass when parts re-render on their own in their order", async () => {
    const { registry, refresh, render } = setup()
    const pass = render("a", "b", "c")
    for (const id of ["a", "c"])
      registry.set(id, id.toUpperCase(), undefined, pass)
    await Promise.resolve()
    expect(refresh).not.toHaveBeenCalled()
  })

  it("drops a part that unmounts", () => {
    const { registry, published, render } = setup()
    render("a", "b", "c")
    registry.remove("b")
    expect(published.at(-1)).toEqual(["A", "C"])
  })

  it("survives StrictMode's effect replay", () => {
    const { registry, published, refresh, render } = setup()
    const pass = render("a", "b")
    registry.remove("a")
    registry.remove("b")
    registry.set("a", "A", undefined, pass)
    registry.set("b", "B", undefined, pass)
    registry.finish(pass)
    expect(refresh).toHaveBeenCalled()
    expect(published.at(-1)).toEqual(["A", "B"])
  })

  it("publishes an empty list when the root renders no parts", () => {
    const { registry, published, render } = setup()
    render("a")
    registry.remove("a")
    registry.finish({})
    expect(published.at(-1)).toEqual([])
  })
})
