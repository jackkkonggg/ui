import type { ReactNode } from "react"

import type { OpenStateProps } from "../overlay.types"

/**
 * A sheet rising from the bottom of the window: how a narrow window shows choices, and a surface for reading. A drag
 * down, Escape or a press on the dimmed page closes it. The page behind does not scroll, and focus stays inside until it
 * closes. Content taller than the sheet scrolls in it.
 */
export type SheetProps = OpenStateProps & {
  /** Web: false when the body places its own first focus, also while its controls load. */
  autoFocus?: boolean
  /** Names the sheet, and is its heading unless `hideHeading`. */
  title: string
  description?: string
  hideHeading?: boolean
  /**
   * `content`: as tall as its content. `tall`: always at the cap, for a whole page or a list that a shorter sheet would
   * cut short.
   */
  rest?: "content" | "tall"
  /** `page`: over a page. `player`: darker, over video. */
  tone?: "page" | "player"
  children: ReactNode
  testId?: string
}
