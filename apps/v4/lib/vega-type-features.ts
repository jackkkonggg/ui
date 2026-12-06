import { createLocalStorage } from "@ui-sdk/core"

import { letterforms, type Letterform } from "@/lib/vega-font-preference"
import catalog from "@/lib/vega-typography.json"

export type Figures = "proportional" | "tabular"
export type Role = (typeof catalog.roles)[number]
export type RoleFeatures = {
  letters?: Letterform
  figures?: Figures
  extra?: string
}
export type RoleSettings = Record<string, RoleFeatures>
export const allRoles = "all"

export const roleStorage = createLocalStorage("vega.docs.typography.roles.v1")

// Letterforms and figure spacing have their own controls. These are Onest's other discretionary features.
export const extraTags = [
  "kern",
  "calt",
  "case",
  "sups",
  "ordn",
  "afrc",
] as const

export function validExtra(value: string) {
  if (!value.trim()) return true
  return value.split(",").every((part) => {
    const match = /^\s*"([a-z]{4})"\s+([01])\s*$/.exec(part)
    return match && extraTags.some((tag) => tag === match[1])
  })
}

export function readRoleSettings(raw: string | null): RoleSettings {
  if (!raw) return {}
  try {
    const data = JSON.parse(raw)
    if (!data || typeof data !== "object" || Array.isArray(data)) return {}
    const settings: RoleSettings = {}
    for (const key of [allRoles, ...catalog.roles.map((role) => role.name)]) {
      const entry = data[key]
      if (!entry || typeof entry !== "object") continue
      const clean: RoleFeatures = {}
      if (
        key !== allRoles &&
        typeof entry.letters === "string" &&
        Object.hasOwn(letterforms, entry.letters)
      )
        clean.letters = entry.letters
      if (entry.figures === "tabular" || entry.figures === "proportional")
        clean.figures = entry.figures
      if (typeof entry.extra === "string" && validExtra(entry.extra))
        clean.extra = entry.extra.trim()
      if (Object.keys(clean).length) settings[key] = clean
    }
    return settings
  } catch {
    return {}
  }
}

export function resolveFeatures(
  role: Role,
  letters: Letterform,
  settings: RoleSettings
) {
  const own = settings[role.name]
  const all = settings[allRoles]
  return {
    letters: own?.letters ?? letters,
    figures: own?.figures ?? all?.figures ?? role.figures,
    extra: own?.extra ?? all?.extra ?? "",
  }
}

export function settingForScope(scope: string, update: RoleFeatures) {
  const current = readRoleSettings(roleStorage.get())
  const merged = { ...current[scope], ...update }
  if (Object.values(merged).some((value) => value !== undefined))
    current[scope] = merged
  else delete current[scope]
  roleStorage.set(JSON.stringify(current))
}
