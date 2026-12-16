/**
 * The menu family's contract: DropdownMenu, ContextMenu and Menubar share one set of parts. Web
 * (`apps/v4/registry/bases/ui-sdk/ui`) uses these compound parts. Hosts accept at least these props with these
 * meanings and may add platform props (`className` on web, `testID` on native), but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

export type MenuSide = "top" | "bottom" | "left" | "right" | "start" | "end"
export type MenuAlign = "start" | "center" | "end"

export type MenuRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export type MenuTriggerProps = {
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}

export type MenuContentProps = {
  side?: MenuSide
  align?: MenuAlign
  children?: ReactNode
}

export type MenuItemProps = {
  /** Runs when the item is chosen by pointer or keyboard. Choosing an item closes the whole menu. */
  onSelect?: () => void
  /** Disabled items still take focus and match typeahead, but choosing one does nothing. */
  disabled?: boolean
  variant?: "default" | "destructive"
  /** The text typeahead matches when the children aren't plain text. */
  label?: string
  "aria-label"?: string
  children?: ReactNode
}

export type MenuCheckboxItemProps = {
  checked?: boolean
  defaultChecked?: boolean
  /** Toggling keeps the menu open. */
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
  "aria-label"?: string
  children?: ReactNode
}

export type MenuRadioGroupProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  children?: ReactNode
}

export type MenuRadioItemProps = {
  value: string
  disabled?: boolean
  label?: string
  "aria-label"?: string
  children?: ReactNode
}

export type MenuSubProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

export type MenuSubTriggerProps = {
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}

export type MenuSubContentProps = { children?: ReactNode }
export type MenuGroupProps = { children?: ReactNode }
export type MenuLabelProps = { children?: ReactNode }
export type MenuSeparatorProps = Record<never, never>
export type MenuShortcutProps = { children?: ReactNode }

/** A context menu opens from a region: secondary click, long press, Shift+F10 or the context menu key. */
export type ContextMenuTriggerProps = {
  disabled?: boolean
  children?: ReactNode
}

export type MenubarProps = { children?: ReactNode }
