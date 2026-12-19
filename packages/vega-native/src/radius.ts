import { createContext, useContext } from "react"
import { radii } from "@jackkkonggg/vega-tokens"

const controlRadii = {
  sharp: { sm: 0, md: 0, lg: 0 },
  subtle: { sm: 2, md: 3, lg: 4 },
  rounded: radii,
}
export type RadiusPreset = keyof typeof controlRadii

/** Existing native hosts use the token radii until they opt into another preset. */
const Radius = createContext<RadiusPreset>("rounded")
export const VegaRadiusProvider = Radius.Provider

export function useControlRadii() {
  return controlRadii[useContext(Radius)]
}
