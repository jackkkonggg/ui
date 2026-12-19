export const radiusPresets = ["sharp", "subtle", "rounded"] as const
export type RadiusPreset = (typeof radiusPresets)[number]
export const defaultRadiusPreset = "sharp" satisfies RadiusPreset

export function isRadiusPreset(value: unknown): value is RadiusPreset {
  return radiusPresets.some((preset) => preset === value)
}
