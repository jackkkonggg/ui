import { createContext, useContext, type ReactNode } from "react"

/** What an icon inside a control draws: the control's glyph size and its content colour. */
export type IconDefaults = { size?: number; color?: string }

export const IconContext = createContext<IconDefaults>({})

export function useIconDefaults(): IconDefaults {
  return useContext(IconContext)
}

/** The glyphs the controls draw. */
export type ControlIcons = Readonly<
  Record<
    | "close"
    | "check"
    | "copy"
    | "chosen"
    | "search"
    | "submenu"
    | "back"
    | "info"
    | "onward"
    | "news"
    | "degraded"
    | "unavailable"
    | "fewer"
    | "more",
    ReactNode
  >
>
