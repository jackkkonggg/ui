/**
 * Keyboard rules for the menu family (DropdownMenu, ContextMenu, Menubar). They restate what ui-sdk keeps internal
 * (`components/menu/menu-api.js`, `components/menubar/menubar.js`, `foundation/text/typeahead.js`); the contract cases
 * check the result against the real web components. Pure: no DOM, no React Native, and time comes in as `now`.
 */
import {
  rovingFocusForKey,
  type RovingDirection,
  type RovingItem,
} from "../roving/roving-model"

export type MenuNode = Readonly<{
  value: string
  /** What typeahead matches. */
  label: string
  disabled?: boolean
  /** Checkbox and radio items toggle and keep the menu open; plain items close it. */
  kind?: "item" | "checkbox" | "radio"
  /** Items of the submenu this node opens. */
  items?: readonly MenuNode[]
}>

export const menuMoveKeys = [
  "ArrowDown",
  "ArrowUp",
  "Home",
  "End",
  "PageUp",
  "PageDown",
] as const

/** Every key an open menu handles, besides printable characters for typeahead. */
export const menuKeys = [
  ...menuMoveKeys,
  "ArrowLeft",
  "ArrowRight",
  "Escape",
  "Tab",
  "Enter",
  " ",
] as const

/** Keys on a closed trigger that open its menu. */
export const menuTriggerKeys = ["ArrowDown", "ArrowUp", "Enter", " "] as const

/**
 * The item a move key highlights. Disabled items take focus, as the menu pattern asks, and movement wraps. With
 * nothing highlighted, ArrowDown starts at the first item and ArrowUp at the last.
 */
export function menuHighlightForKey(
  items: readonly RovingItem[],
  highlighted: string | undefined,
  key: string
): string | undefined {
  const mapped = key === "PageUp" ? "Home" : key === "PageDown" ? "End" : key
  return rovingFocusForKey(items, highlighted, mapped, {
    axis: "vertical",
    disabledFocusable: true,
    homeEnd: true,
  })
}

/** Where focus lands when a trigger key opens a menu. */
export function menuOpenFocus(key: string): "first" | "last" | undefined {
  if (key === "ArrowUp") return "last"
  return key === "ArrowDown" || key === "Enter" || key === " "
    ? "first"
    : undefined
}

// Typeahead

export const menuTypeaheadTimeout = 500

export type TypeaheadState = Readonly<{
  query: string
  lastKey: string
  /** Repeating one character steps through the items that start with it. */
  stepping: boolean
  /** When the last character was typed; the query clears `menuTypeaheadTimeout` ms later. */
  at: number
}>

/** Lower case without accents, as ui-sdk folds text before matching. */
export function foldLabel(text: string): string {
  const folded = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
  const first = folded.charCodeAt(0)
  const last = folded.charCodeAt(folded.length - 1)
  return first > 32 && first < 127 && last > 32 && last < 127
    ? folded
    : folded.trim()
}

/** A key typeahead considers: one printable character, no modifiers (hosts check modifiers). */
export const isTypeaheadKey = (key: string) => key.length === 1

/** Whether a query is still running at `now`, so Space extends it instead of choosing. */
export function typeaheadActive(
  state: TypeaheadState | undefined,
  now: number
): boolean {
  return !!state?.query && now - state.at < menuTypeaheadTimeout
}

/**
 * Typeahead over `labels`. A single character searches from the item after `current`; a longer query re-checks the
 * current item first; repeating one character cycles through the matches. Returns the matched index, or -1 with the
 * query kept running, as ui-sdk does.
 */
export function typeahead(
  state: TypeaheadState | undefined,
  key: string,
  labels: readonly string[],
  current: number,
  now: number
): { state: TypeaheadState | undefined; index: number } {
  const live = typeaheadActive(state, now) ? state : undefined
  if (key.length !== 1 || (key === " " && !live)) {
    return { state: live, index: -1 }
  }
  const char = foldLabel(key) || key
  const query = (live?.query ?? "") + char
  const stepping =
    char === live?.lastKey && (live.stepping || live.query.length === 1)
  const next: TypeaheadState = { query, lastKey: char, stepping, at: now }
  const scan = (prefix: string, start: number) => {
    const count = labels.length
    for (let step = 0; step < count; step++) {
      const index = (((start + step) % count) + count) % count
      if (foldLabel(labels[index]).startsWith(prefix)) return index
    }
    return -1
  }
  const searchStart = (text: string) =>
    text.length === 1 ? current + 1 : Math.max(current, 0)
  if (stepping) {
    const whole = scan(query, Math.max(current, 0))
    return {
      state: next,
      index: whole !== -1 ? whole : scan(char, searchStart(char)),
    }
  }
  return { state: next, index: scan(query, searchStart(query)) }
}

// One open menu level

export type MenuLevel = Readonly<{
  items: readonly MenuNode[]
  highlighted: string | undefined
  /** Whether this level is a submenu, which ArrowLeft and Escape close back to its parent item. */
  submenu: boolean
  /** Whether the menu belongs to a horizontal menubar, whose neighbours ArrowLeft and ArrowRight reach. */
  inBar: boolean
  direction?: RovingDirection
  typeahead?: TypeaheadState
}>

export type MenuAction =
  | { type: "highlight"; value: string }
  | { type: "open-submenu"; value: string }
  | { type: "close-submenu" }
  /** Move to the neighbouring menubar menu: 1 is the next one in reading order. */
  | { type: "bar"; by: 1 | -1 }
  /** Close the whole menu and return focus to its trigger. */
  | { type: "close" }
  /** Choose an enabled item. Plain items then close the whole menu; checkbox and radio items keep it open. */
  | { type: "choose"; value: string; closes: boolean }
  | { type: "none" }

/** What a key does in an open menu level, and the typeahead state to keep. */
export function menuKey(
  level: MenuLevel,
  key: string,
  now: number
): { action: MenuAction; typeahead: TypeaheadState | undefined } {
  const { items, highlighted, direction = "ltr" } = level
  const live = typeaheadActive(level.typeahead, now)
    ? level.typeahead
    : undefined
  const done = (action: MenuAction, state = live) => ({
    action,
    typeahead: state,
  })
  const current = items.find((item) => item.value === highlighted)
  const resolved =
    direction === "rtl" && key === "ArrowRight"
      ? "ArrowLeft"
      : direction === "rtl" && key === "ArrowLeft"
        ? "ArrowRight"
        : key
  if ((menuMoveKeys as readonly string[]).includes(resolved)) {
    const value = menuHighlightForKey(items, highlighted, resolved)
    return done(value ? { type: "highlight", value } : { type: "none" })
  }
  switch (resolved) {
    case "ArrowRight":
      if (current?.items && !current.disabled)
        return done({ type: "open-submenu", value: current.value })
      return done(level.inBar ? { type: "bar", by: 1 } : { type: "none" })
    case "ArrowLeft":
      if (level.submenu) return done({ type: "close-submenu" })
      return done(level.inBar ? { type: "bar", by: -1 } : { type: "none" })
    case "Escape":
      return done(level.submenu ? { type: "close-submenu" } : { type: "close" })
    case "Tab":
      return done({ type: "close" })
    case "Enter":
    case " ": {
      if (key === " " && live) {
        const found = typeahead(
          live,
          " ",
          items.map((item) => item.label),
          items.findIndex((item) => item.value === highlighted),
          now
        )
        if (found.index !== -1)
          return done(
            { type: "highlight", value: items[found.index].value },
            found.state
          )
      }
      if (!current || current.disabled) return done({ type: "none" }, undefined)
      if (current.items)
        return done({ type: "open-submenu", value: current.value }, undefined)
      return done(
        {
          type: "choose",
          value: current.value,
          closes: (current.kind ?? "item") === "item",
        },
        undefined
      )
    }
  }
  if (isTypeaheadKey(key)) {
    const found = typeahead(
      live,
      key,
      items.map((item) => item.label),
      items.findIndex((item) => item.value === highlighted),
      now
    )
    return done(
      found.index === -1
        ? { type: "none" }
        : { type: "highlight", value: items[found.index].value },
      found.state
    )
  }
  return done({ type: "none" })
}

// Menubar triggers

export type MenubarTrigger = Readonly<{
  value: string
  label: string
  disabled?: boolean
}>

export type MenubarAction =
  | { type: "focus"; value: string }
  | { type: "open"; focus: "first" | "last" }
  | { type: "none" }

/**
 * A key on a closed menubar trigger. Left and Right (swapped in right-to-left), Home and End move between triggers,
 * reaching disabled ones and wrapping; typeahead matches trigger labels; the trigger keys open an enabled trigger's
 * menu.
 */
export function menubarKey(
  triggers: readonly MenubarTrigger[],
  focused: string,
  key: string,
  options: { direction?: RovingDirection; typeahead?: TypeaheadState },
  now: number
): { action: MenubarAction; typeahead: TypeaheadState | undefined } {
  const live = typeaheadActive(options.typeahead, now)
    ? options.typeahead
    : undefined
  const moved = rovingFocusForKey(triggers, focused, key, {
    axis: "horizontal",
    direction: options.direction,
    disabledFocusable: true,
    homeEnd: true,
  })
  if (moved !== undefined)
    return { action: { type: "focus", value: moved }, typeahead: live }
  if (isTypeaheadKey(key) && key !== " ") {
    const found = typeahead(
      live,
      key,
      triggers.map((trigger) => trigger.label),
      triggers.findIndex((trigger) => trigger.value === focused),
      now
    )
    return {
      action:
        found.index === -1
          ? { type: "none" }
          : { type: "focus", value: triggers[found.index].value },
      typeahead: found.state,
    }
  }
  const trigger = triggers.find((item) => item.value === focused)
  const focus = menuOpenFocus(key)
  return {
    action:
      focus && trigger && !trigger.disabled
        ? { type: "open", focus }
        : { type: "none" },
    typeahead: live,
  }
}

/** The trigger a `bar` action reaches from `from`, wrapping. */
export function menubarNeighbour(
  triggers: readonly MenubarTrigger[],
  from: string,
  by: 1 | -1
): MenubarTrigger | undefined {
  const index = triggers.findIndex((trigger) => trigger.value === from)
  if (index === -1 || !triggers.length) return undefined
  return triggers[(index + by + triggers.length) % triggers.length]
}
