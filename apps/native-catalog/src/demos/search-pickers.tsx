import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"

import { DemoFrame, DemoIcon } from "./layout"
import { OverlayIcon } from "./overlay-menu"
import fixtures from "./search-fixtures.json"

const frameworks = fixtures.queries.frameworks
const countries = fixtures.queries.countries
type Name =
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

function Frameworks() {
  return (
    <>
      <V.ComboboxEmpty>No items found.</V.ComboboxEmpty>
      <V.ComboboxList>
        {frameworks.map((framework) => (
          <V.ComboboxItem key={framework} value={framework}>
            {framework}
          </V.ComboboxItem>
        ))}
      </V.ComboboxList>
    </>
  )
}
function Zones() {
  return (
    <>
      <V.ComboboxEmpty>No timezones found.</V.ComboboxEmpty>
      <V.ComboboxList>
        {fixtures.queries.zones.map((group, index) => (
          <React.Fragment key={group.value}>
            {index > 0 && <V.ComboboxSeparator />}
            <V.ComboboxGroup>
              <V.ComboboxLabel>{group.value}</V.ComboboxLabel>
              {group.items.map((zone) => (
                <V.ComboboxItem key={zone} value={zone}>
                  {zone}
                </V.ComboboxItem>
              ))}
            </V.ComboboxGroup>
          </React.Fragment>
        ))}
      </V.ComboboxList>
    </>
  )
}
function Countries({ detailed }: { detailed: boolean }) {
  const p = V.usePalette()
  return (
    <>
      <V.ComboboxEmpty>No countries found.</V.ComboboxEmpty>
      <V.ComboboxList>
        {countries.map((country) => (
          <V.ComboboxItem key={country.value} value={country.value}>
            {country.label}
            {detailed && (
              <V.Text type="caption" style={{ color: p["muted-foreground"] }}>
                {country.continent + " (" + country.code + ")"}
              </V.Text>
            )}
          </V.ComboboxItem>
        ))}
      </V.ComboboxList>
    </>
  )
}

export function ComboExample({ name }: { name: Name }) {
  const testID = "combo-" + name
  if (name === "multiple")
    return (
      <DemoFrame width={320}>
        <V.Combobox
          testID={testID}
          multiple
          autoHighlight
          defaultValue={[frameworks[0]]}
        >
          <V.ComboboxChips>
            <V.ComboboxChipsInput aria-label="Frameworks" />
          </V.ComboboxChips>
          <V.ComboboxContent>
            <Frameworks />
          </V.ComboboxContent>
        </V.Combobox>
      </DemoFrame>
    )
  if (name === "popup")
    return (
      <DemoFrame width={256}>
        <V.Combobox testID={testID}>
          <V.ComboboxTrigger aria-label="Country">
            <V.ComboboxValue placeholder="Select country" />
          </V.ComboboxTrigger>
          <V.ComboboxContent>
            <V.ComboboxInput
              aria-label="Search countries"
              placeholder="Search"
            />
            <Countries detailed={false} />
          </V.ComboboxContent>
        </V.Combobox>
      </DemoFrame>
    )
  const zones = name === "groups" || name === "input-group"
  const country = name === "custom"
  return (
    <DemoFrame width={name === "input-group" ? 216 : 202}>
      <V.Combobox
        testID={testID}
        defaultValue={name === "clear" ? frameworks[0] : null}
        disabled={name === "disabled"}
        autoHighlight={name === "auto-highlight"}
      >
        <V.ComboboxInput
          aria-label={country ? "Country" : zones ? "Timezone" : "Framework"}
          aria-invalid={name === "invalid"}
          showClear={name === "clear"}
          placeholder={
            country
              ? "Search countries..."
              : zones
                ? "Select a timezone"
                : "Select a framework"
          }
        >
          {name === "input-group" && (
            <V.InputGroupAddon>
              <DemoIcon name="Globe" muted />
            </V.InputGroupAddon>
          )}
        </V.ComboboxInput>
        <V.ComboboxContent width={name === "input-group" ? 240 : undefined}>
          {country ? (
            <Countries detailed />
          ) : zones ? (
            <Zones />
          ) : (
            <Frameworks />
          )}
        </V.ComboboxContent>
      </V.Combobox>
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
  const [open, setOpen] = useState(false)
  const rows: readonly CommandRow[] = fixtures.commands[name]
  const groups = [...new Set(rows.map((row) => row.group))]
  return (
    <>
      <V.Button
        variant="outline"
        style={{ alignSelf: "center" }}
        onClick={() => setOpen(true)}
      >
        Open Menu
      </V.Button>
      <V.CommandDialog open={open} onOpenChange={setOpen}>
        <V.CommandInput autoFocus placeholder="Type a command or search..." />
        <V.CommandList>
          <V.CommandEmpty>No results found.</V.CommandEmpty>
          {groups.map((group, index) => (
            <React.Fragment key={group}>
              {index > 0 && <V.CommandSeparator />}
              <V.CommandGroup heading={group}>
                {rows
                  .filter((row) => row.group === group)
                  .map((row) => (
                    <V.CommandItem
                      key={row.label}
                      onSelect={() => setOpen(false)}
                    >
                      {row.icon && <OverlayIcon name={row.icon} />}
                      {row.label}
                      {row.shortcut && (
                        <V.CommandShortcut>{row.shortcut}</V.CommandShortcut>
                      )}
                    </V.CommandItem>
                  ))}
              </V.CommandGroup>
            </React.Fragment>
          ))}
        </V.CommandList>
      </V.CommandDialog>
    </>
  )
}
