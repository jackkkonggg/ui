import type { ReactNode } from "react"

import type {
  OpenStateProps,
  OverlayAlign,
  OverlaySide,
  RenderTrigger,
} from "../overlay.types"

/** A panel anchored to a control: a picker, a set of details, a short form. A click outside or Escape closes it. */
export type PopoverProps = OpenStateProps & {
  /** Names the panel, and heads the sheet it opens as in a narrow window. */
  label: string
  trigger: RenderTrigger
  side?: OverlaySide
  align?: OverlayAlign
  /** Between the trigger and the panel, in points; default the recipe's. */
  sideOffset?: number
  /** The panel's width in points; default its content's. */
  width?: number
  children: ReactNode
}
