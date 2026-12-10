import { z } from "zod"

import { models } from "./models"

const settingsSchema = z.object({
  mode: z.enum(["complete", "insert", "edit"]),
  model: z.string(),
  temperature: z.number().min(0).max(1),
  maxLength: z.number().int().min(0).max(4000),
  topP: z.number().min(0).max(1),
  prompt: z.string(),
  insertion: z.string(),
  input: z.string(),
  instructions: z.string(),
})
export type PlaygroundSettings = z.infer<typeof settingsSchema>
export const initialSettings: PlaygroundSettings = {
  mode: "complete",
  model: models[0].id,
  temperature: 0.56,
  maxLength: 256,
  topP: 0.9,
  prompt: "",
  insertion: "",
  input: "",
  instructions: "",
}
const presetSchema = z.object({
  createdAt: z.number(),
  id: z.string(),
  name: z.string(),
  description: z.string(),
  settings: settingsSchema,
})
export type SavedPreset = z.infer<typeof presetSchema>
const presetPrefix = "vega.playground.preset.v1."

export function readSavedPresets(): SavedPreset[] {
  try {
    const result: SavedPreset[] = []
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)
      if (!key?.startsWith(presetPrefix)) continue
      try {
        const parsed = presetSchema.safeParse(
          JSON.parse(localStorage.getItem(key) ?? "null")
        )
        if (parsed.success && key === presetPrefix + parsed.data.id)
          result.push(parsed.data)
      } catch {
        continue
      }
    }
    return result.sort((a, b) => b.createdAt - a.createdAt)
  } catch {
    return []
  }
}

export function savePreset(preset: SavedPreset) {
  localStorage.setItem(presetPrefix + preset.id, JSON.stringify(preset))
}

export function deletePreset(id: string) {
  localStorage.removeItem(presetPrefix + id)
}

export function readSharedSettings(hash: string) {
  const serialized = new URLSearchParams(hash.slice(1)).get("preset")
  if (!serialized) return
  try {
    return settingsSchema.parse(JSON.parse(serialized))
  } catch {
    return
  }
}
