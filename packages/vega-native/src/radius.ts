import { createContext, useContext } from "react"
import { radii, sharpRadii, subtleRadii } from "@jackkkonggg/vega-tokens"

const controlRadii = {
  sharp: sharpRadii,
  subtle: subtleRadii,
  rounded: radii,
}
export type RadiusPreset = keyof typeof controlRadii

const Radius = createContext<RadiusPreset>("sharp")
export const VegaRadiusProvider = Radius.Provider

export function useControlRadii() {
  return controlRadii[useContext(Radius)]
}
