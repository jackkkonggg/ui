// Generated from the settings-01 registry block. Run pnpm generate:model.
export const languages = [
  { value: "en" as const, label: "English" },
  { value: "fr" as const, label: "Français" },
  { value: "ja" as const, label: "日本語" },
]

export type ProviderSettings = {
  providerName: string
  language: (typeof languages)[number]["value"]
}

export const initialSettings: ProviderSettings = {
  providerName: "Vega",
  language: "en",
}

export function editProviderSetting<K extends keyof ProviderSettings>(
  saved: ProviderSettings,
  edits: Partial<ProviderSettings>,
  key: K,
  value: ProviderSettings[K]
): Partial<ProviderSettings> {
  const next = { ...edits }
  if (value === saved[key]) {
    delete next[key]
  } else {
    next[key] = value
  }
  return next
}

export function readProviderSettings(value: unknown): ProviderSettings | null {
  if (!value || typeof value !== "object") return null
  if (!("providerName" in value) || typeof value.providerName !== "string") {
    return null
  }
  if (!("language" in value)) return null

  const providerName = value.providerName.trim()
  const language = languages.find((option) => option.value === value.language)
  return providerName && language
    ? { providerName, language: language.value }
    : null
}
