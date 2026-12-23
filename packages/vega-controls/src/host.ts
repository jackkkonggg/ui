import { createContext, use, type ComponentType, type ReactNode } from "react"

/** A control drawn as a link, with its classes resolved. `onClick` runs before the page changes. */
export type ControlLinkProps = Readonly<{
  href: string
  className: string
  "aria-label"?: string
  "aria-current"?: true
  "data-hero-action"?: string
  "data-testid"?: string
  onClick?: () => void
  children: ReactNode
}>

/** Web: what the app around the controls supplies. */
export type ControlsHost = {
  /** The glyph of a dialog's corner close button, from the app's own icon set. */
  closeIcon: ReactNode
  /** The app's anchor, which its router follows. */
  Link: ComponentType<ControlLinkProps>
}

export const ControlsHostContext = createContext<ControlsHost | undefined>(
  undefined
)

export function useControlsHost() {
  const host = use(ControlsHostContext)
  if (!host)
    throw new Error("Vega controls need a ControlsHostContext around the app.")
  return host
}
