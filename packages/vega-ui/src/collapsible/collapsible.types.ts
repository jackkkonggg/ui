/**
 * Collapsible's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/collapsible.tsx`) uses these compound parts. Hosts
 * accept at least these props with these meanings and may add platform props, but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

export type CollapsibleRootProps = {
  /** Whether the panel is open. Pass it to control the collapsible. */
  open?: boolean
  defaultOpen?: boolean
  /** Runs when a press on the trigger opens or closes the panel. */
  onOpenChange?: (open: boolean) => void
  /** The trigger stays focusable, but pressing it does nothing. */
  disabled?: boolean
  children?: ReactNode
}

export type CollapsibleTriggerProps = {
  "aria-label"?: string
  children?: ReactNode
}

export type CollapsibleContentProps = { children?: ReactNode }
