import assert from "node:assert/strict"
import { test } from "vitest"

import { createToastStore } from "./toast-store"

type Content = Readonly<{
  tone: string
  title?: string
  message: string
  action?: Readonly<{ label: string; onPress: () => void }>
  onDismiss?: () => void
}>

function store() {
  const tasks: (() => void)[] = []
  const toasts = createToastStore<Content>((task) => tasks.push(task))
  const flush = () => {
    for (const task of tasks.splice(0)) task()
  }
  const shown = () =>
    toasts
      .snapshot()
      .map(
        (entry) =>
          `${entry.id}:${entry.content.message}:${entry.open ? "open" : "leaving"}`
      )
  return { toasts, flush, shown }
}

const saved: Content = { tone: "info", message: "Saved" }

test("a toast shows, rewrites in place, and leaves only once its exit has run", () => {
  const { toasts, flush, shown } = store()
  toasts.set("a", saved)
  toasts.set("b", { tone: "unavailable", message: "Could not save" })
  toasts.set("a", { ...saved, message: "Saved again" })
  assert.deepEqual(shown(), ["a:Saved again:open", "b:Could not save:open"])
  toasts.close("a")
  flush()
  assert.deepEqual(
    shown(),
    ["a:Saved again:leaving", "b:Could not save:open"],
    "a closed toast stays while it slides out"
  )
  toasts.remove("a")
  assert.deepEqual(shown(), ["b:Could not save:open"])
})

test("a close followed by a set in the same commit keeps the toast open", () => {
  const { toasts, flush, shown } = store()
  toasts.set("a", saved)
  toasts.close("a")
  toasts.set("a", saved)
  flush()
  assert.deepEqual(shown(), ["a:Saved:open"])
})

test("a leaving toast that is set again comes back, and remove leaves an open toast alone", () => {
  const { toasts, flush, shown } = store()
  toasts.set("a", saved)
  toasts.close("a")
  flush()
  toasts.set("a", saved)
  toasts.remove("a")
  assert.deepEqual(shown(), ["a:Saved:open"])
})

test("the close button calls the owner's onDismiss, or closes an unowned toast until its owner closes it", () => {
  const { toasts, flush, shown } = store()
  let dismissed = 0
  toasts.set("owned", { ...saved, onDismiss: () => (dismissed += 1) })
  toasts.dismiss("owned")
  assert.equal(dismissed, 1)
  assert.deepEqual(
    shown(),
    ["owned:Saved:open"],
    "the owner decides when it closes"
  )

  toasts.set("free", saved)
  toasts.dismiss("free")
  toasts.set("free", saved)
  assert.deepEqual(
    shown().at(-1),
    "free:Saved:leaving",
    "its owner rendering it again does not bring it back"
  )
  toasts.close("free")
  flush()
  toasts.remove("free")
  toasts.set("free", saved)
  assert.deepEqual(
    shown().at(-1),
    "free:Saved:open",
    "once its owner closed it, it can show again"
  )
})

test("an unchanged set does not notify", () => {
  const { toasts } = store()
  let heard = 0
  toasts.subscribe(() => (heard += 1))
  toasts.set("a", saved)
  toasts.set("a", saved)
  assert.equal(heard, 1)
})
