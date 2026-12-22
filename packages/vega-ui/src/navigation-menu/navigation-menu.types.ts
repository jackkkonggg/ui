/**
 * NavigationMenu's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/navigation-menu.tsx`) is compound: a
 * `NavigationMenuList` of `NavigationMenuItem`s, each holding either a `NavigationMenuTrigger` with its
 * `NavigationMenuContent` panel or a plain `NavigationMenuLink`. One panel is open at a time, named by its item's
 * `value`. Hosts accept at least these props with these meanings and may add platform props, but never rename or
 * reinterpret them.
 */
import type * as React from "react"

export type NavigationMenuProps = {
  /** The open item's value, or `null` when every panel is closed. */
  value?: string | null
  defaultValue?: string | null
  /** Runs when a panel opens or closes, with the open item's value or `null`. */
  onValueChange?: (value: string | null) => void
  /** @defaultValue "horizontal" */
  orientation?: "horizontal" | "vertical"
  /** Milliseconds a pointer rests on a trigger before its panel opens. */
  delay?: number
  /** Milliseconds after the pointer leaves before the panel closes. */
  closeDelay?: number
  children?: React.ReactNode
}

export type NavigationMenuListProps = { children?: React.ReactNode }
export type NavigationMenuItemProps = {
  /** Names the item's panel in `value`. */
  value?: string
  children?: React.ReactNode
}
export type NavigationMenuTriggerProps = {
  /** The trigger stays out of arrow-key order and never opens. */
  disabled?: boolean
  children?: React.ReactNode
}
export type NavigationMenuContentProps = { children?: React.ReactNode }
export type NavigationMenuLinkProps = {
  href?: string
  children?: React.ReactNode
}

/** A top-level trigger or link, as the contract cases describe it. */
export type NavigationMenuEntry = {
  /** The item's value, for a trigger; links have none. */
  value?: string
  label: string
  kind: "trigger" | "link"
  disabled?: boolean
}
