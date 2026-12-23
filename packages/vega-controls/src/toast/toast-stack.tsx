import { useSyncExternalStore, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { useAfter } from "../framework/use-after"
import { motion } from "../motion.css"
import { toast as recipe } from "../recipes"
import { sizes } from "../values.css"
import { toastFace } from "./toast-face"
import type { ToastContent, ToastEntry, ToastStore } from "./toast-store"

/**
 * Web: the toasts, newest last, in the column the app places. Arriving, one makes its room as it fades in; leaving, it
 * fades, then its neighbours close the gap.
 */
export function ToastStack<Content extends ToastContent>({
  store,
  render,
}: {
  store: ToastStore<Content>
  /** Draws a toast. `dismiss` is its close button's. */
  render: (content: Content, dismiss: () => void) => ReactNode
}) {
  const entries = useSyncExternalStore(
    store.subscribe,
    store.snapshot,
    () => NONE
  )
  return entries.map(({ id, open, content }: ToastEntry<Content>) => (
    <ToastSlot key={id} leaving={!open} onExited={() => store.remove(id)}>
      {render(content, () => store.dismiss(id))}
    </ToastSlot>
  ))
}

const NONE: readonly never[] = []

function ToastSlot({
  leaving,
  onExited,
  children,
}: {
  leaving: boolean
  onExited: () => void
  children: ReactNode
}) {
  useAfter(
    leaving,
    (recipe.exitDuration + recipe.closeDuration) * 1000,
    onExited
  )
  return (
    <div inert={leaving}>
      <html.div style={[styles.rows, leaving && styles.closed]}>
        <html.div style={styles.room}>
          <html.div
            style={[
              toastFace.slot,
              toastFace.gap,
              leaving ? toastFace.leaving : toastFace.shown,
            ]}
          >
            {children}
          </html.div>
        </html.div>
      </html.div>
    </div>
  )
}

const styles = css.create({
  rows: {
    display: "grid",
    // The row is shorter than its grid while it opens; held at the end, its foot stays put.
    alignContent: "end",
    gridTemplateRows: { default: "1fr", "@starting-style": "0fr" },
    transitionProperty: "grid-template-rows",
    transitionDuration: sizes.toastEnterDuration,
    transitionTimingFunction: motion.easeOut,
  },
  closed: {
    gridTemplateRows: "0fr",
    transitionDuration: sizes.toastCloseDuration,
    transitionDelay: sizes.toastExitDuration,
  },
  room: {
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
  },
})
