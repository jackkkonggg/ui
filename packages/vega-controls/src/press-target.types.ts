import type { ComponentProps, ReactNode } from "react"
import type { html } from "react-strict-dom"

/** What a control's pressable element takes, whichever element it turns out to be. */
export type PressTargetProps = {
  /** An address makes it a link; `onPress` then runs before the page changes. */
  href?: string
  /** A page of another site, which a browser opens beside this one. */
  external?: boolean
  onPress?: () => void
  label?: string
  testId?: string
  disabled?: boolean
  expanded?: boolean
  pressed?: boolean
  popup?: "dialog" | "menu"
  /** `ariaKeyShortcuts` text naming its keys. */
  shortcuts?: string
  /** `data-*` marks the app finds it by. */
  marks?: Readonly<Record<`data-${string}`, string | undefined>>
  /** The mouse came onto it or left it. */
  onHover?: (hovered: boolean) => void
  /** The whole look of the element itself. */
  style: ComponentProps<typeof html.div>["style"]
  /** `focused` is for its `FocusRing`: undefined in a browser, whose own state shows the ring. */
  children: (state: { focused: boolean | undefined }) => ReactNode
}
