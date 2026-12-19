import { createContext, useContext } from "react"
import { radii } from "@jackkkonggg/vega-tokens"

const controlRadii = {
  sharp: { sm: 0, md: 0, lg: 0 },
  subtle: { sm: 2, md: 3, lg: 4 },
  rounded: radii,
}
export type RadiusPreset = keyof typeof controlRadii

const Radius = createContext<RadiusPreset>("sharp")
export const VegaRadiusProvider = Radius.Provider

export function useControlRadii() {
  return controlRadii[useContext(Radius)]
}
