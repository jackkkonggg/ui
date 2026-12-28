import type { ReactNode } from "react"

import type { OpenStateProps } from "../overlay.types"

/**
 * A sheet rising from the bottom of the window: how a narrow window shows choices, and a surface for reading. A drag
 * down, Escape or a press on the dimmed page closes it. The page behind does not scroll, and focus stays inside until it
 * closes. Content taller than the sheet scrolls in it.
 */
export type SheetProps = OpenStateProps & {
  /** Wait for an action to finish before accepting Escape, Close, a drag or an outside press. */
  dismissible?: boolean
  /** Called only after a completed exit, including when the caller closed the sheet. */
  onExited?: () => void
  /** Show the header action on web as well. Compact native sheets show it by default. */
  showCloseButton?: boolean
  /** Web: false when the body places its own first focus, also while its controls load. */
  autoFocus?: boolean
  /** Names the sheet, and is its heading unless `hideHeading`. */
  title: string
  description?: string
  hideHeading?: boolean
  /**
   * `content` fits its body. `list` stays tall while its scrollable content changes.
   * `tall` is for a full page that owns scrolling itself on native.
   */
  rest?: "content" | "list" | "tall"
  /** `page`: over a page. `player`: darker, over video. */
  tone?: "page" | "player"
  children: ReactNode
  testId?: string
}
