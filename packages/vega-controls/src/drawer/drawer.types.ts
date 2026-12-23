import type { ReactNode } from "react"

import type { OpenStateProps } from "../overlay.types"

/**
 * A panel from the window's right side: a list beside what stays in view, or a narrow window's menu. Escape or a press
 * beside it closes it, and on the web a swipe back to its side. Focus stays inside until it closes. Its body fills it
 * and scrolls itself.
 */
export type DrawerProps = OpenStateProps & {
  /** Names the panel. Its body draws its own heading. */
  title: string
  /** `page`: a page of its own, over the whole window. `player`: beside the picture, which it dims. */
  tone?: "page" | "player"
  children: ReactNode
  testId?: string
}
