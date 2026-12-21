"use client"

import * as React from "react"
import { createLocalStorage } from "@ui-sdk/core"

import {
  initialSettings,
  readProviderSettings,
} from "@/registry/bases/ui-sdk/blocks/settings-01/provider-settings"
import { ProviderSettingsForm } from "@/registry/bases/ui-sdk/blocks/settings-01/provider-settings-form"

const storage = createLocalStorage("vega.example.provider-settings.v1")

export default function ProviderSettingsPage() {
  const stored = React.useSyncExternalStore<string | null | undefined>(
    storage.subscribe,
    storage.get,
    () => undefined
  )
  let settings = initialSettings
  if (stored) {
    try {
      settings = readProviderSettings(JSON.parse(stored)) ?? initialSettings
    } catch {
      settings = initialSettings
    }
  }

  return (
    <fieldset
      aria-busy={stored === undefined}
      disabled={stored === undefined}
      className="min-w-0 p-4 sm:p-8"
    >
      <ProviderSettingsForm
        ready={stored !== undefined}
        value={settings}
        onSave={(next) => storage.set(JSON.stringify(next))}
      />
    </fieldset>
  )
}
