/**
 * What every overlay decides, shared by the web and native hosts: which ways of dismissing close it, where focus goes
 * when it opens and closes, what Tab does inside it, how long hover and focus wait before it opens or closes, and
 * which layer of a stack Escape or an outside press reaches. Plain data and functions, with time passed in, so the
 * same cases run against this model, the web components in jsdom and the native hosts.
 *
 * Measured on the web registry components (`apps/v4/registry/bases/ui-sdk/ui`) over ui-sdk 0.1.0-beta.24.
 */

export type OverlayKind =
  | "dialog"
  | "alert-dialog"
  | "sheet"
  | "drawer"
  | "popover"
  | "tooltip"
  | "hover-card"

/** `true` blocks the page, `"trap-focus"` keeps Tab inside while the page stays usable, `false` sits beside the page. */
export type OverlayModal = boolean | "trap-focus"

/** Why an overlay opened or closed, named as ui-sdk names them. */
export type OverlayReason =
  | "trigger-press"
  | "trigger-hover"
  | "trigger-focus"
  | "escape-key"
  | "outside-press"
  | "focus-out"
  | "close-press"

/** Where focus lands when an overlay opens. */
export type InitialFocus =
  /** The first focusable element inside, or the content itself when there is none. */
  | "first-focusable"
  /** The first Close part (an alert dialog's Cancel), otherwise as `first-focusable`. */
  | "first-close"
  /** Focus stays where it was. */
  | "none"

/** What Tab does while focus is inside. */
export type TabBehaviour =
  /** Tab and Shift+Tab wrap inside the content. */
  | "trap"
  /** Shift+Tab from the first element goes back to the trigger; Tab past the last leaves and closes. */
  | "flow"
  /** Tab past the last element leaves and closes; the content never holds focus on its own. */
  | "leave"

export type HoverTiming = {
  /** Milliseconds the pointer rests on the trigger before it opens. */
  delay: number
  /** Milliseconds before it closes once the pointer leaves the trigger and the content. */
  closeDelay: number
  /** Milliseconds keyboard focus rests on the trigger before it opens. */
  focusDelay: number
  /** Another overlay of the same kind open now, or closed less than this long ago, skips `delay`. 0 turns it off. */
  warmFor: number
}

export type OverlayBehaviour = {
  modal: OverlayModal
  initialFocus: InitialFocus
  tab: TabBehaviour
  /** Whether a press outside closes it while it is modal. A non-modal dialog never closes on one. */
  outsidePress: boolean
  /** Whether pressing the trigger while open closes it. */
  triggerToggles: boolean
  hover?: HoverTiming
}

const dialogLike: OverlayBehaviour = {
  modal: true,
  initialFocus: "first-focusable",
  tab: "trap",
  outsidePress: true,
  triggerToggles: false,
}

/** The behaviour each overlay has when the caller sets nothing. */
export const overlayBehaviours: Record<OverlayKind, OverlayBehaviour> = {
  dialog: dialogLike,
  sheet: dialogLike,
  drawer: dialogLike,
  "alert-dialog": {
    ...dialogLike,
    initialFocus: "first-close",
    outsidePress: false,
  },
  popover: {
    modal: false,
    initialFocus: "first-focusable",
    tab: "flow",
    outsidePress: true,
    triggerToggles: true,
  },
  // The registry Tooltip sets `delay` to 0; ui-sdk's own default is 600.
  tooltip: {
    modal: false,
    initialFocus: "none",
    tab: "leave",
    outsidePress: true,
    triggerToggles: false,
    hover: { delay: 0, closeDelay: 0, focusDelay: 0, warmFor: 400 },
  },
  "hover-card": {
    modal: false,
    initialFocus: "none",
    tab: "leave",
    outsidePress: true,
    triggerToggles: false,
    hover: { delay: 600, closeDelay: 300, focusDelay: 600, warmFor: 0 },
  },
}

export type OverlayOptions = {
  modal?: OverlayModal
  /** Where focus starts when it opens, overriding the kind's own choice. */
  initialFocus?: "auto" | "content" | "none"
  /** `false` stops Escape, outside presses and focus leaving from closing it. Triggers and Close parts still can. */
  dismissible?: boolean
  delay?: number
  closeDelay?: number
}

/** The behaviour for `kind` with the caller's options applied. */
export function overlayBehaviour(
  kind: OverlayKind,
  options: OverlayOptions = {}
): OverlayBehaviour {
  const base = overlayBehaviours[kind]
  const modal = options.modal ?? base.modal
  return {
    ...base,
    modal,
    // A non-modal dialog lets focus leave, like a popover, but stays open when it does.
    tab: modal === false && base.tab === "trap" ? "flow" : base.tab,
    hover: base.hover && {
      ...base.hover,
      delay: options.delay ?? base.hover.delay,
      focusDelay:
        base.hover.focusDelay === 0 ? 0 : (options.delay ?? base.hover.delay),
      closeDelay: options.closeDelay ?? base.hover.closeDelay,
    },
  }
}

/** Whether `reason` closes an open overlay of `kind`. */
export function overlayCloses(
  kind: OverlayKind,
  reason: OverlayReason,
  options: OverlayOptions = {}
): boolean {
  const behaviour = overlayBehaviour(kind, options)
  const dismissal =
    reason === "escape-key" ||
    reason === "outside-press" ||
    reason === "focus-out"
  if (dismissal && options.dismissible === false) return false
  // A non-modal dialog sits beside the page: focus may leave it and the page may be pressed while it stays open.
  const besidePage =
    overlayBehaviours[kind].tab === "trap" && behaviour.modal === false
  switch (reason) {
    case "close-press":
    case "escape-key":
      return true
    case "trigger-press":
      return behaviour.triggerToggles
    case "outside-press":
      return !besidePage && behaviour.outsidePress
    case "focus-out":
      return !besidePage && behaviour.tab !== "trap"
    default:
      return false
  }
}

/**
 * Where focus goes after closing. Escape, Close parts, the trigger and a backdrop press send it back to the trigger.
 * Focus leaving, or a press on something focusable outside, never pulls it back.
 */
export function focusAfterClose(
  reason: OverlayReason,
  pressedFocusable = false
): "trigger" | "stay" {
  if (reason === "focus-out") return "stay"
  if (reason === "outside-press") return pressedFocusable ? "stay" : "trigger"
  return "trigger"
}

/** A focusable element inside the content, in tab order. `close` marks a Close part. */
export type FocusStop = { id: string; close?: boolean }

/** The element that takes focus when the overlay opens, `"content"` for the content itself, or none. */
export function initialFocusTarget(
  kind: OverlayKind,
  stops: readonly FocusStop[],
  options: OverlayOptions = {}
): string | undefined {
  const behaviour = overlayBehaviour(kind, options)
  if (options.initialFocus === "none") return undefined
  if (options.initialFocus === "content") return "content"
  if (behaviour.initialFocus === "none") return undefined
  if (behaviour.initialFocus === "first-close") {
    const close = stops.find((stop) => stop.close)
    if (close) return close.id
  }
  return stops[0]?.id ?? "content"
}

export type TabOutcome =
  | { focus: string }
  | { focus: "trigger" }
  /** Focus leaves for the page after the trigger, and the overlay closes when its behaviour says so. */
  | { leave: true }

/** What Tab or Shift+Tab does from `focused` (an id in `stops`, or `"content"`). */
export function overlayTab(
  kind: OverlayKind,
  stops: readonly FocusStop[],
  focused: string,
  shift: boolean,
  options: OverlayOptions = {}
): TabOutcome {
  const { tab } = overlayBehaviour(kind, options)
  const index = stops.findIndex((stop) => stop.id === focused)
  const atStart = index <= 0
  const atEnd = index === -1 ? !stops.length : index === stops.length - 1
  if (tab === "trap") {
    if (!stops.length) return { focus: "content" }
    if (shift && atStart) return { focus: stops.at(-1)!.id }
    if (!shift && atEnd) return { focus: stops[0].id }
    return { focus: stops[index + (shift ? -1 : 1)].id }
  }
  if (shift && atStart)
    return tab === "flow" ? { focus: "trigger" } : { leave: true }
  if (!shift && atEnd) return { leave: true }
  return { focus: stops[index + (shift ? -1 : 1)].id }
}

/**
 * Milliseconds before a hover overlay opens, from the pointer resting on the trigger or keyboard focus reaching it.
 * `warm` is whether another overlay of the same kind is open or closed less than `warmFor` ago (see `isWarm`).
 */
export function openDelay(
  kind: OverlayKind,
  via: "pointer" | "focus",
  warm: boolean,
  options: OverlayOptions = {}
): number | undefined {
  const timing = overlayBehaviour(kind, options).hover
  if (!timing) return undefined
  if (via === "focus") return timing.focusDelay
  return warm && timing.warmFor > 0 ? 0 : timing.delay
}

/** Milliseconds a hover overlay stays open after the pointer leaves the trigger and the content. */
export function closeDelay(
  kind: OverlayKind,
  options: OverlayOptions = {}
): number | undefined {
  return overlayBehaviour(kind, options).hover?.closeDelay
}

/** Whether a hover overlay of `kind` opens without its delay: another is open, or one closed less than `warmFor` ago. */
export function isWarm(
  kind: OverlayKind,
  now: number,
  state: { anyOpen: boolean; lastClosedAt?: number }
): boolean {
  const warmFor = overlayBehaviours[kind].hover?.warmFor ?? 0
  if (!warmFor) return false
  if (state.anyOpen) return true
  return state.lastClosedAt !== undefined && now - state.lastClosedAt < warmFor
}

/** One open overlay in a stack, oldest first. `parent` is the overlay it opened from. */
export type OverlayLayer = {
  id: string
  kind: OverlayKind
  parent?: string
  options?: OverlayOptions
}

/** The layer Escape closes: the topmost, when Escape may close it. Escape never reaches past a layer that refuses it. */
export function escapeTarget(
  stack: readonly OverlayLayer[]
): string | undefined {
  const top = stack.at(-1)
  return top && overlayCloses(top.kind, "escape-key", top.options)
    ? top.id
    : undefined
}

/** The layer an outside press closes: only the topmost, so a nested dialog closes back to its parent. */
export function outsidePressTarget(
  stack: readonly OverlayLayer[]
): string | undefined {
  const top = stack.at(-1)
  return top && overlayCloses(top.kind, "outside-press", top.options)
    ? top.id
    : undefined
}

/** Every layer that closes with `id`: the layer and all the layers opened from it. */
export function closingWith(
  stack: readonly OverlayLayer[],
  id: string
): string[] {
  const closing = new Set([id])
  for (const layer of stack)
    if (layer.parent && closing.has(layer.parent)) closing.add(layer.id)
  return stack.filter((layer) => closing.has(layer.id)).map((l) => l.id)
}
