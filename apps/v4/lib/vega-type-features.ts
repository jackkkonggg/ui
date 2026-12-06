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

export const onestFeatures = [
  {
    tag: "kern",
    name: "Kerning",
    description:
      "Tightens the gaps between pairs like AV and AT so the word looks evenly spaced.",
    sample: "AVATAR",
    defaultOn: true,
  },
  {
    tag: "calt",
    name: "Contextual letterforms",
    description:
      "Changes a letter’s shape to fit its neighbors. In tattoo, the foot of each t curls upward.",
    sample: "tattoo",
    defaultOn: true,
  },
  {
    tag: "case",
    name: "Uppercase punctuation",
    description:
      "Raises dashes and colons to align with capital letters. Watch the dashes beside LIVE.",
    sample: "— LIVE —",
    defaultOn: false,
  },
  {
    tag: "sups",
    name: "Superscript digits",
    description:
      "Raises and shrinks the digits 2 and 3 for square and cubic units. Other digits stay on the baseline.",
    sample: "m2 · m3",
    defaultOn: false,
  },
  {
    tag: "ordn",
    name: "Ordinal letters",
    description:
      "Raises an a or o after a number, as in Spanish ordinal abbreviations.",
    sample: "1a · 2o",
    defaultOn: false,
  },
  {
    tag: "afrc",
    name: "Compact fractions",
    description:
      "Replaces common fractions like 1/2 and 3/4 with a single, compact character.",
    sample: "1/2 · 3/4",
    defaultOn: false,
  },
] as const

type FeatureTag = (typeof onestFeatures)[number]["tag"]
type FeatureChoices = Partial<Record<FeatureTag, boolean>>

export function parseExtra(value: string): FeatureChoices | undefined {
  const choices: FeatureChoices = {}
  if (!value.trim()) return choices
  for (const part of value.split(",")) {
    const match = /^\s*"([a-z]{4})"\s+([01])\s*$/.exec(part)
    const feature = match && onestFeatures.find(({ tag }) => tag === match[1])
    if (!feature) return undefined
    choices[feature.tag] = match[2] === "1"
  }
  return choices
}

export function changeFeature(
  choices: FeatureChoices,
  tag: FeatureTag,
  on: boolean
) {
  const next = { ...choices, [tag]: on }
  return onestFeatures
    .filter(({ tag }) => next[tag] !== undefined)
    .map(({ tag }) => `"${tag}" ${Number(next[tag])}`)
    .join(", ")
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
      if (typeof entry.extra === "string" && parseExtra(entry.extra))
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
