import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"

import { DemoFrame, DemoIcon } from "./layout"
import { OverlayIcon } from "./overlay-menu"
import fixtures from "./search-fixtures.json"

const frameworks = fixtures.queries.frameworks.map((label) => ({
  value: label,
  label,
}))
const zones = fixtures.queries.zones.flatMap((group) =>
  group.items.map((label) => ({ value: label, label, group: group.value }))
)
const countries = fixtures.queries.countries.map((item) => ({
  ...item,
  description: item.continent + " (" + item.code + ")",
}))
export function ComboExample({
  name,
}: {
  name:
    | "basic"
    | "multiple"
    | "clear"
    | "groups"
    | "custom"
    | "invalid"
    | "disabled"
    | "auto-highlight"
    | "popup"
    | "input-group"
}) {
  const [value, select] = useState(name === "clear" ? frameworks[0].value : ""),
    [many, pick] = useState<string[]>([frameworks[0].value]),
    zonesList = name === "groups" || name === "input-group",
    country = name === "custom" || name === "popup"
  if (name === "multiple")
    return (
      <DemoFrame width={320}>
        <V.Combobox
          testID="combo-multiple"
          label="Frameworks"
          hideLabel
          multiple
          autoHighlight
          value={many}
          onValueChange={pick}
          options={frameworks}
          placeholder=""
        />
      </DemoFrame>
    )
  return (
    <DemoFrame
      width={name === "popup" ? 256 : name === "input-group" ? 216 : 202}
    >
      <V.Combobox
        testID={"combo-" + name}
        label={country ? "Country" : zonesList ? "Timezone" : "Framework"}
        value={value}
        onValueChange={select}
        options={
          name === "custom"
            ? countries
            : name === "popup"
              ? fixtures.queries.countries
              : zonesList
                ? zones
                : frameworks
        }
        hideLabel
        invalid={name === "invalid"}
        disabled={name === "disabled"}
        showClear={name === "clear"}
        autoHighlight={name === "auto-highlight"}
        searchInside={name === "popup"}
        searchPlaceholder={name === "popup" ? "Search" : undefined}
        menuWidth={name === "input-group" ? 240 : undefined}
        startIcon={
          name === "input-group" ? <DemoIcon name="Globe" muted /> : undefined
        }
        emptyLabel={
          name === "custom"
            ? "No countries found."
            : zonesList
              ? "No timezones found."
              : "No items found."
        }
        placeholder={
          name === "custom"
            ? "Search countries..."
            : name === "popup"
              ? "Select country"
              : zonesList
                ? "Select a timezone"
                : "Select a framework"
        }
      />
    </DemoFrame>
  )
}
type CommandRow = {
  label: string
  group: string
  icon?: string
  shortcut?: string
}
export function CommandExample({
  name,
}: {
  name: keyof typeof fixtures.commands
}) {
  const rows: readonly CommandRow[] = fixtures.commands[name]
  return (
    <V.Command
      label="Open Menu"
      triggerStyle={{ alignSelf: "center" }}
      menuWidth={512}
      placeholder="Type a command or search..."
      actions={rows.map((item) => ({
        ...item,
        value: item.label,
        icon: item.icon ? <OverlayIcon name={item.icon} /> : undefined,
      }))}
    />
  )
}
