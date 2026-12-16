import React, { useEffect, useRef, useState } from "react"
import { AccessibilityInfo, View } from "react-native"

import {
  Button,
  ConfirmationSheet,
  Field,
  FieldError,
  FieldLabel,
  Input,
  Panel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  usePalette,
} from "./index"
import {
  editProviderSetting,
  initialSettings,
  languages,
  readProviderSettings,
  type ProviderSettings,
} from "./provider-settings-model"

export interface SettingsStorage {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
}

export function ProviderSettingsForm(props: {
  storage: SettingsStorage
  headingTestID?: string
  storageKey?: string
}) {
  const storageKey = props.storageKey ?? "vega.provider-settings.v1"
  return (
    <SettingsForm
      key={storageKey}
      storageKey={storageKey}
      storage={props.storage}
      headingTestID={props.headingTestID}
    />
  )
}

function SettingsForm({
  storage,
  storageKey,
  headingTestID,
}: {
  storage: SettingsStorage
  storageKey: string
  headingTestID?: string
}) {
  const p = usePalette()
  const [saved, setSaved] = useState<ProviderSettings | null>(null)
  const [readError, setReadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [edits, setEdits] = useState<Partial<ProviderSettings>>({})
  const [confirmation, setConfirmation] = useState<ProviderSettings | null>(
    null
  )
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const [notice, setNotice] = useState("")
  const saveButton = useRef<View>(null)

  useEffect(() => {
    let active = true
    setReadError(false)
    const load = async () => {
      try {
        const raw = await storage.getItem(storageKey)
        let parsed: ProviderSettings | null = null
        if (raw !== null) {
          try {
            parsed = readProviderSettings(JSON.parse(raw))
          } catch {
            /* Use defaults for invalid saved JSON. */
          }
        }
        if (active) setSaved(parsed ?? initialSettings)
      } catch {
        if (active) setReadError(true)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [attempt, storage, storageKey])

  if (!saved)
    return (
      <Panel>
        <Text>
          {readError
            ? "Couldn’t load provider settings."
            : "Loading provider settings…"}
        </Text>
        {readError && (
          <Button onClick={() => setAttempt((number) => number + 1)}>
            Retry
          </Button>
        )}
      </Panel>
    )
  const baseline = saved
  const draft = { ...baseline, ...edits }
  const next = readProviderSettings(draft)
  function edit<K extends keyof ProviderSettings>(
    field: K,
    value: ProviderSettings[K]
  ) {
    setEdits((previous) =>
      editProviderSetting(baseline, previous, field, value)
    )
    setNotice("")
  }
  async function confirm() {
    if (!confirmation || pending.current) return
    pending.current = true
    setBusy(true)
    let message: string
    try {
      await storage.setItem(storageKey, JSON.stringify(confirmation))
      setSaved(confirmation)
      setEdits({})
      message = "Settings saved."
    } catch {
      message = "Couldn’t save. Your edits are here. Try again."
    } finally {
      pending.current = false
      setBusy(false)
      setConfirmation(null)
    }
    setNotice(message)
    AccessibilityInfo.announceForAccessibility(message)
  }

  return (
    <Panel style={{ padding: 24, gap: 24 }}>
      <View style={{ gap: 4 }}>
        <Text
          testID={headingTestID}
          accessibilityRole="header"
          type="label"
          style={{ fontSize: 16, lineHeight: 24 }}
        >
          Provider settings
        </Text>
        <Text
          type="body-sm"
          style={{ lineHeight: 20, color: p["muted-foreground"] }}
        >
          Choose a provider name and playback language.
        </Text>
      </View>
      <Field>
        <FieldLabel>Provider name</FieldLabel>
        <Input
          testID="settings-provider"
          value={draft.providerName}
          autoCorrect={false}
          returnKeyType="done"
          onValueChange={(value) => edit("providerName", value)}
        />
        <FieldError>
          {!draft.providerName.trim() ? "Enter a provider name." : undefined}
        </FieldError>
      </Field>
      <Field>
        <FieldLabel>Playback language</FieldLabel>
        <Select
          value={draft.language}
          onValueChange={(language) => edit("language", language)}
          testID="settings-language"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button
        ref={saveButton}
        testID="settings-save"
        disabled={!next || busy}
        onClick={() => setConfirmation(next)}
      >
        Save changes
      </Button>
      {notice !== "" && (
        <Text type="body-sm" testID="settings-notice">
          {notice}
        </Text>
      )}
      {confirmation && (
        <ConfirmationSheet
          title="Save provider settings?"
          description={
            confirmation.providerName +
            " · " +
            languages.find((item) => item.value === confirmation.language)
              ?.label
          }
          returnFocus={saveButton}
          testID="settings"
          busy={busy}
          onCancel={() => setConfirmation(null)}
          onConfirm={confirm}
        />
      )}
    </Panel>
  )
}
