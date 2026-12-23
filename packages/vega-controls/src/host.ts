import { createContext, use, type ComponentType, type ReactNode } from "react"

import type { ControlIcons } from "./icon-context"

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
  /** Glyphs from the app's own icon set, which take their size and colour from `IconContext`. */
  icons: ControlIcons
  /** The app's anchor, which its router follows. */
  Link: ComponentType<ControlLinkProps>
  /** A window as narrow as a phone's: menus and lists then open in a sheet. */
  useCompact: () => boolean
  /** Opens an address through the app's router. Without one, a link stays a plain anchor. */
  useNavigate: () => ((href: string) => void) | undefined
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
