import { useState } from "react"
import {
  Button,
  Panel,
  Select,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { ScrollView, View } from "react-native"

import {
  IconButton,
  label,
  SidebarNavigationItem,
  type Entry,
} from "./sidebar-navigation"

export function SidebarSettingsDialog({
  entries,
  width,
}: {
  entries: readonly Entry[]
  width: number
}) {
  const p = usePalette()
  const [dialogOpen, setDialogOpen] = useState(true)
  const [selected, select] = useState("Messages & media")
  const wide = width >= 540
  if (width <= 0) return null
  return (
    <View
      style={{
        minHeight: 540,
        padding: wide ? 24 : 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: dialogOpen ? "rgba(0,0,0,0.65)" : p.background,
      }}
    >
      {dialogOpen ? (
        <Panel
          style={{
            maxWidth: 800,
            width: "100%",
            height: 480,
            flexDirection: wide ? "row" : "column",
            padding: 0,
            gap: 0,
            backgroundColor: p.popover,
            overflow: "hidden",
          }}
        >
          {wide && (
            <ScrollView
              style={{
                width: 218,
                flexGrow: 0,
                backgroundColor: p.sidebar,
              }}
              contentContainerStyle={{ padding: 8, gap: 2 }}
            >
              {entries.map((entry) => (
                <SidebarNavigationItem
                  key={label(entry)}
                  entry={entry}
                  selected={selected}
                  select={select}
                />
              ))}
            </ScrollView>
          )}
          <View style={{ flex: 1, minWidth: 0, padding: 16, gap: 16 }}>
            <View
              style={{ flexDirection: "row", gap: 8, alignItems: "center" }}
            >
              <View style={{ flex: 1 }}>
                <Text type="body-sm">Settings　›　{selected}</Text>
              </View>
              <IconButton
                title="Close settings"
                icon="X"
                onPress={() => setDialogOpen(false)}
              />
            </View>
            {!wide && (
              <Select
                hideLabel
                label="Settings section"
                value={selected}
                options={entries.map((item) => ({
                  label: label(item),
                  value: label(item),
                }))}
                onValueChange={select}
              />
            )}
            <ScrollView contentContainerStyle={{ gap: 16 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <View
                  key={i}
                  style={{
                    height: 120,
                    borderRadius: 8,
                    backgroundColor: p.muted,
                  }}
                />
              ))}
            </ScrollView>
          </View>
        </Panel>
      ) : (
        <Button onPress={() => setDialogOpen(true)}>Open Dialog</Button>
      )}
    </View>
  )
}
