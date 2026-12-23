import type { ReactNode } from "react"

import type {
  OpenStateProps,
  OverlayAlign,
  OverlaySide,
  RenderTrigger,
} from "../overlay.types"

/** `danger` for a row that removes something. Its label, glyph and highlight take the tone. */
export type MenuTone = "default" | "danger"

/** What every row of a menu, an item or a submenu's row, draws. */
type MenuRowEntry = {
  key: string
  /** The row's name; type-ahead matches its start. */
  label: string
  /** The row's glyph; none keeps the gutter empty, so every label lines up. */
  icon?: ReactNode
  /** The muted value at the row's end, such as a setting's current choice. */
  detail?: ReactNode
  tone?: MenuTone
  disabled?: boolean
  testId?: string
}

/**
 * A row that acts: `onSelect` in place, or `href` opening an address (`beforeNavigate` first, on a plain click). The
 * menu closes before it acts. `checked` marks a radio choice.
 */
export type MenuItemEntry = MenuRowEntry & {
  kind: "item"
  /** A muted line under the label saying what the row does. */
  description?: string | null
  checked?: boolean
} & (
    | { onSelect: () => void; href?: undefined }
    | { href: string; beforeNavigate?: () => void }
  )

/** A row that opens a menu beside it: on hover, a press, → or Return; ← or Escape closes it again. */
export type MenuSubmenuEntry = MenuRowEntry & {
  kind: "submenu"
  items: readonly MenuEntry[]
  /** Names the submenu's panel for tests. */
  panelTestId?: string
}

/** One of a stepper's two buttons; without `onPress` it is at its end. */
type MenuStep = { label: string; onPress?: () => void }

/** A row that keeps the menu open while its number goes up and down. The keyboard passes over it. */
export type MenuStepperEntry = {
  kind: "stepper"
  key: string
  label: string
  icon?: ReactNode
  count: number
  fewer: MenuStep
  more: MenuStep
  testId?: string
  countTestId?: string
}

/**
 * One entry of a menu, in reading order. `usage` is a muted line naming a measure, and `content` the caller's own row;
 * the keyboard passes over both.
 */
export type MenuEntry =
  | MenuItemEntry
  | MenuSubmenuEntry
  | MenuStepperEntry
  | { kind: "separator"; key: string }
  | { kind: "heading"; key: string; label: string }
  | {
      kind: "usage"
      key: string
      label: string
      value: string
      testId?: string
    }
  | { kind: "content"; key: string; content: ReactNode }

/**
 * An action menu anchored to its trigger. ↓ ↑ move the highlight and wrap, Home and End go to the ends, a letter types
 * ahead, Return or Space chooses, → and ← open and close a submenu beside its row, Escape closes, and a click outside
 * closes it. In a window as narrow as a phone's the same entries open in a sheet.
 */
export type MenuProps = OpenStateProps & {
  /** Names the menu. */
  label: string
  trigger: RenderTrigger
  items: readonly MenuEntry[]
  side?: OverlaySide
  align?: OverlayAlign
}

export type MenuSheetProps = {
  label: string
  items: readonly MenuEntry[]
  /** Shows the menu's name, or its first heading, at the sheet's top, and a rule under every row. */
  headed?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}
