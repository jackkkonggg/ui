import React, { useEffect, useState } from "react"
import {
  Button,
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  Text,
} from "@jackkkonggg/vega-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { View } from "react-native"

import { Card, CardHeading, layout } from "./card"

const notifications = [
  [
    "transactions",
    "Transaction alerts",
    "Deposits, withdrawals, and transfers.",
  ],
  ["security", "Security alerts", "Login attempts and account changes."],
  ["goals", "Goal milestones", "Updates at 25%, 50%, 75%, and 100%."],
  ["market", "Market updates", "Daily portfolio summary and price alerts."],
] as const

const preferencesKey = "vega.catalog.home.notifications.v1"

export function Notifications() {
  const [selected, setSelected] = useState<string[]>([
    "transactions",
    "security",
  ])
  const [busy, setBusy] = useState(true)
  const [notice, tell] = useState("")
  useEffect(() => {
    let alive = true
    AsyncStorage.getItem(preferencesKey)
      .then((raw) => {
        const stored: unknown = raw === null ? null : JSON.parse(raw)
        if (alive && Array.isArray(stored))
          setSelected(
            notifications.map(([id]) => id).filter((id) => stored.includes(id))
          )
      })
      .catch(() => {
        if (alive) tell("Couldn’t load saved preferences.")
      })
      .finally(() => {
        if (alive) setBusy(false)
      })
    return () => {
      alive = false
    }
  }, [])
  async function save() {
    setBusy(true)
    try {
      await AsyncStorage.setItem(preferencesKey, JSON.stringify(selected))
      tell("Preferences saved.")
    } catch {
      tell("Couldn’t save preferences. Try again.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card>
      <CardHeading
        title="Notifications"
        description="Choose which email and push alerts you want to receive."
      />
      {notifications.map(([id, label, description]) => (
        <View key={id}>
          <Field orientation="horizontal">
            <Checkbox
              checked={selected.includes(id)}
              disabled={busy}
              onCheckedChange={(checked) => {
                tell("")
                setSelected((current) =>
                  checked
                    ? [...current, id]
                    : current.filter((value) => value !== id)
                )
              }}
            />
            <FieldContent>
              <FieldLabel>{label}</FieldLabel>
              <FieldDescription>{description}</FieldDescription>
            </FieldContent>
          </Field>
        </View>
      ))}
      <Button
        variant="default"
        testID="home-save-preferences"
        disabled={busy}
        style={layout.fillButton}
        onClick={save}
      >
        Save Preferences
      </Button>
      {!!notice && (
        <Text accessibilityLiveRegion="polite" type="caption">
          {notice}
        </Text>
      )}
    </Card>
  )
}
