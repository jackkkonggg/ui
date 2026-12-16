/**
 * Accordion's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/accordion.tsx`) uses these compound parts. Hosts accept
 * at least these props with these meanings and may add platform props, but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

export type AccordionRootProps = {
  /** The open items' values. Pass it to control the accordion. */
  value?: string[]
  defaultValue?: string[]
  /** Runs with every open item's value when a press opens or closes one. */
  onValueChange?: (value: string[]) => void
  /** Lets several items stay open at once. Otherwise opening one closes the other. */
  multiple?: boolean
  /**
   * Lets the open item close when only one can be open. Vega defaults to `true`; with `false` the open item's trigger
   * reads as disabled and a press leaves it open.
   */
  collapsible?: boolean
  /** Every trigger stays focusable, but pressing does nothing. */
  disabled?: boolean
  children?: ReactNode
}

export type AccordionItemProps = {
  value: string
  /** The trigger stays focusable, but pressing it does nothing. */
  disabled?: boolean
  children?: ReactNode
}

export type AccordionTriggerProps = {
  "aria-label"?: string
  children?: ReactNode
}

export type AccordionContentProps = { children?: ReactNode }
