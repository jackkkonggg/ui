import { createContext, useContext } from "react"

/** What an icon inside a control draws: the control's glyph size and its content colour. */
export type IconDefaults = { size?: number; color?: string }

export const IconContext = createContext<IconDefaults>({})

export function useIconDefaults(): IconDefaults {
  return useContext(IconContext)
}
