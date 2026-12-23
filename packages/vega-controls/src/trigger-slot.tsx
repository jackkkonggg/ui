import type { ComponentProps } from "react"

/**
 * Web: the element an anchored overlay's trigger renders around the control that opens it. It takes the overlay's
 * press, keyboard and ARIA state without a tab stop of its own: the control inside keeps focus and its press bubbles
 * here.
 */
export function TriggerSlot(props: ComponentProps<"div">) {
  return <div {...props} style={{ display: "inline-flex", outline: "none" }} />
}

/** The first focusable element inside a trigger slot: where focus returns when the overlay closes. */
export function focusTarget(slot: HTMLElement | null) {
  return slot?.querySelector<HTMLElement>("button, a[href], [tabindex='0']")
}
