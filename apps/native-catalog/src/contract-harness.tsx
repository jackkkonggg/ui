/**
 * Mounts one shared keyboard case at a time so the macOS XCUITests can replay the full vega-ui case tables against the
 * real native hosts. The app shows it instead of the catalog when launched with `--contract-harness`. Each case is
 * published as JSON in `harness-case`, so the tests read cases from the bundle rather than a copy that could drift.
 */
import React, { useState } from "react"
import {
  Button,
  Direction,
  RadioGroup,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  ToggleGroup,
  VegaAppearanceProvider,
  usePalette,
} from "@jackkkonggg/vega-native"
import { radioGroupKeyCases } from "@jackkkonggg/vega-ui/radio-group/contract-cases"
import type { RovingKeyCase } from "@jackkkonggg/vega-ui/roving"
import { tabsKeyCases } from "@jackkkonggg/vega-ui/tabs/contract-cases"
import { toggleGroupKeyCases } from "@jackkkonggg/vega-ui/toggle-group/contract-cases"
import { View } from "react-native"

const tables = {
  tabs: tabsKeyCases,
  "radio-group": radioGroupKeyCases,
  "toggle-group": toggleGroupKeyCases,
} as const satisfies Record<string, readonly RovingKeyCase[]>
type Component = keyof typeof tables

/**
 * Every host starts with `start` selected, as the cases require. ToggleGroup starts empty instead: the test's click on
 * `start` presses it, where a click on an already pressed item would release it.
 */
function Host({ component, c }: { component: Component; c: RovingKeyCase }) {
  const [radio, setRadio] = useState(c.start)
  const [toggled, setToggled] = useState<string[]>([])
  switch (component) {
    case "tabs":
      return (
        <Tabs defaultValue={c.start} orientation={c.orientation}>
          <TabsList
            aria-label="Harness tabs"
            testID="harness-tabs"
            stretch={c.orientation !== "vertical"}
          >
            {c.items.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.value}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )
    case "radio-group":
      return (
        <RadioGroup
          label="Harness radio group"
          options={c.items.map((item) => ({ ...item, label: item.value }))}
          value={radio}
          onValueChange={setRadio}
          horizontal={c.orientation === "horizontal"}
        />
      )
    case "toggle-group":
      return (
        <ToggleGroup
          label="Harness toggle group"
          options={c.items.map((item) => ({
            ...item,
            label: item.value,
            // A label unlike the visible text, so the tests find the button rather than its text.
            accessibilityLabel: `Toggle ${item.value}`,
          }))}
          value={toggled}
          onValueChange={setToggled}
          orientation={c.orientation}
        />
      )
  }
}

function Harness() {
  const p = usePalette()
  const [component, setComponent] = useState<Component>("tabs")
  const [index, setIndex] = useState(0)
  const cases = tables[component]
  const c = cases[index % cases.length]
  const published = JSON.stringify({
    component,
    index,
    count: cases.length,
    ...c,
  })
  return (
    <View
      testID="contract-harness"
      style={{ flex: 1, padding: 24, gap: 16, backgroundColor: p.background }}
    >
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(Object.keys(tables) as Component[]).map((name) => (
          <Button
            key={name}
            testID={`harness-${name}`}
            variant={name === component ? "default" : "outline"}
            onPress={() => {
              setComponent(name)
              setIndex(0)
            }}
          >
            {name}
          </Button>
        ))}
        <Button
          testID="harness-next"
          variant="outline"
          onPress={() => setIndex((i) => i + 1)}
        >
          Next case
        </Button>
      </View>
      <Text testID="harness-case" accessibilityLabel={published}>
        {c.name}
      </Text>
      <Direction direction={c.direction ?? "ltr"}>
        <Host key={`${component}-${index}`} component={component} c={c} />
      </Direction>
    </View>
  )
}

export default function ContractHarness() {
  return (
    <VegaAppearanceProvider value="light">
      <Harness />
    </VegaAppearanceProvider>
  )
}
