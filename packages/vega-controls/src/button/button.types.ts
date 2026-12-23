import type { ReactNode } from "react"

/**
 * Buttons: six variants at three heights. A call site may place a button
 * (width, margins, alignment) but never restyle it.
 *
 * - `primary`: one per view (Play, Resume, Save).
 * - `secondary` (default): the translucent plate of the title hero. It brightens while `expanded`, and more for a
 *   toggle that is `pressed` (Watchlist, a favourite), so it never competes with the primary action.
 * - `overlay`: controls over artwork, such as a card's corner actions.
 * - `ghost`: toolbars, menus, close and dismiss: no fill until hover.
 * - `quiet`: text inside content; its underline appears on hover.
 * - `danger`: remove, delete, sign out.
 */
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "overlay"
  | "ghost"
  | "quiet"
  | "danger"
/** 28, 32, 40 and 48 points tall. `xs` is only for the squares in a Mac window's top bar, beside the traffic lights. */
export type ButtonSize = "xs" | "sm" | "md" | "lg"

export type ButtonStyleProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  heroAction?: "primary" | "trigger" | "secondary" | "extended"
  /** Icon only: exactly as wide as the size is tall. Give the button a `label`. */
  icon?: boolean
  /** An `Icon` before the label; the side's padding tightens to match. */
  startIcon?: ReactNode
  /** An `Icon` after the label. */
  endIcon?: ReactNode
  /** A toggle that is on. */
  pressed?: boolean
  /** The page or item this button stands for is the current one. */
  current?: boolean
  /** The menu or panel it opens is open. */
  expanded?: boolean
  /** `false` for a row or full-width action that should not grow on hover. */
  grow?: boolean
  /** `"start"`: the label sits at the leading edge of a button wider than it (a full-width rail link). */
  align?: "center" | "start"
  /** The accessible name of an icon-only button. */
  label?: string
  /** A string label is drawn in the button's own type; anything else is drawn as given. */
  children?: ReactNode
}

export type ButtonProps = ButtonStyleProps & {
  /** Fit the current label and animate content changes, optionally with two status lines. */
  labelLayout?: "status" | { layout: "status"; detail: string | null }
  /** Secondary information after the main label, such as a release date. */
  trailingText?: string
  disabled?: boolean
  /** Web: it sends the form it stands in. */
  submit?: boolean
  /** The button is waiting on what it does: it draws its bone instead, its own box with the content drawn invisibly. */
  pending?: boolean
  onPress?: () => void
  /** Keyboard or pointer focus entered or left the button. */
  onFocusChange?: (focused: boolean) => void
  /** Takes focus when it mounts (a confirmation's safe choice, the trigger a cancelled confirmation returns to). */
  autoFocus?: boolean
  testId?: string
  /**
   * The id this button and its pending bone share on the web, so a page's reveal hands the one over to the other.
   */
  pair?: string
}

export type ButtonLinkProps = ButtonStyleProps &
  Pick<ButtonProps, "labelLayout"> & {
    href: string
    onNavigate?: () => void
    testId?: string
  }

/** An action and the trigger of its menu, side by side. */
export type SplitButtonProps = {
  children: ReactNode
  trigger?: ReactNode
  pending?: boolean
}
