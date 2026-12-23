/**
 * What a toast shows is the app's. Given `onDismiss`, the close button calls it and the toast's owner closes it; without
 * it, the close button closes the toast itself.
 */
export type ToastContent = Readonly<{ onDismiss?: () => void }>

export type ToastEntry<Content> = Readonly<{
  id: string
  content: Content
  open: boolean
}>

/**
 * The window's toasts, oldest first. A toast is set while it shows and closed when it should go: a closed toast stays
 * in the list, leaving, until `remove` takes it once its exit has run, so the stack can slide it out. A close waits a
 * microtask and a set in between cancels it (React detaches and re-attaches a changed ref callback within one commit),
 * as the layer store does. A toast its close button dismissed stays closed until its owner closes it too.
 */
export function createToastStore<Content extends ToastContent>(
  schedule: (task: () => void) => void = (task) =>
    void Promise.resolve().then(task)
) {
  let entries: readonly ToastEntry<Content>[] = []
  const closing = new Set<string>()
  const dismissed = new Set<string>()
  const listeners = new Set<() => void>()
  const emit = () => {
    for (const listener of listeners) listener()
  }
  const write = (
    id: string,
    change: (entry: ToastEntry<Content>) => ToastEntry<Content>
  ) => {
    entries = entries.map((entry) => (entry.id === id ? change(entry) : entry))
    emit()
  }
  const closeNow = (id: string) => {
    const entry = entries.find((candidate) => candidate.id === id)
    if (entry === undefined || !entry.open) return
    write(id, (current) => ({ ...current, open: false }))
  }
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    snapshot: () => entries,
    /** Shows the toast with this id, or rewrites it in place; a leaving toast comes back. */
    set(id: string, content: Content) {
      closing.delete(id)
      if (dismissed.has(id)) return
      const entry = entries.find((candidate) => candidate.id === id)
      if (entry === undefined) {
        entries = [...entries, { id, content, open: true }]
        emit()
        return
      }
      if (entry.open && same(entry.content, content)) return
      write(id, () => ({ id, content, open: true }))
    },
    /** Its owner is done with it: it slides out. */
    close(id: string) {
      closing.add(id)
      schedule(() => {
        if (!closing.delete(id)) return
        dismissed.delete(id)
        closeNow(id)
      })
    },
    /** The close button: the owner hears it, or the toast closes itself and stays closed while its owner still shows it. */
    dismiss(id: string) {
      const entry = entries.find((candidate) => candidate.id === id)
      if (entry === undefined || !entry.open) return
      if (entry.content.onDismiss !== undefined)
        return entry.content.onDismiss()
      dismissed.add(id)
      closeNow(id)
    },
    /** Its exit has run. */
    remove(id: string) {
      const entry = entries.find((candidate) => candidate.id === id)
      if (entry === undefined || entry.open) return
      entries = entries.filter((candidate) => candidate.id !== id)
      emit()
    },
  }
}

export type ToastStore<Content extends ToastContent> = ReturnType<
  typeof createToastStore<Content>
>

/** Whether two contents say the same: a render makes new objects, down to an action inside one. */
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (!isPlain(a) || !isPlain(b)) return false
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  return [...keys].every((key) => same(a[key], b[key]))
}

function isPlain(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype
  )
}
