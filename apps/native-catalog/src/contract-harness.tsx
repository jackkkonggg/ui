/**
 * Mounts one shared keyboard case at a time so the macOS XCUITests can replay the full vega-ui case tables against the
 * real native hosts. The app shows it instead of the catalog when launched with `--contract-harness`. Each case is
 * published as JSON in `harness-case`, so the tests read cases from the bundle rather than a copy that could drift.
 * Roving cases cover Tabs, RadioGroup and ToggleGroup; activation cases cover Checkbox, Switch and Toggle; menu cases
 * cover DropdownMenu and Menubar; Select cases cover Select.
 */
import React, { useState } from "react"
import {
  Button,
  Checkbox,
  Direction,
  DropdownMenu,
  Menubar,
  type MenuAction,
  RadioGroup,
  Select,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  Toggle,
  ToggleGroup,
  VegaAppearanceProvider,
  usePalette,
} from "@jackkkonggg/vega-native"
import type { ActivationCase } from "@jackkkonggg/vega-ui/activation"
import { checkboxKeyCases } from "@jackkkonggg/vega-ui/checkbox/contract-cases"
import type { MenuKeyCase, MenuNode } from "@jackkkonggg/vega-ui/menu"
import {
  menuFixtures,
  menuKeyCases,
} from "@jackkkonggg/vega-ui/menu/contract-cases"
import { radioGroupKeyCases } from "@jackkkonggg/vega-ui/radio-group/contract-cases"
import type { RovingKeyCase } from "@jackkkonggg/vega-ui/roving"
import type { SelectKeyCase } from "@jackkkonggg/vega-ui/select"
import {
  selectFixtures,
  selectKeyCases,
} from "@jackkkonggg/vega-ui/select/contract-cases"
import { switchKeyCases } from "@jackkkonggg/vega-ui/switch/contract-cases"
import { tabsKeyCases } from "@jackkkonggg/vega-ui/tabs/contract-cases"
import { toggleGroupKeyCases } from "@jackkkonggg/vega-ui/toggle-group/contract-cases"
import { toggleKeyCases } from "@jackkkonggg/vega-ui/toggle/contract-cases"
import { View } from "react-native"

const rovingTables = {
  tabs: tabsKeyCases,
  "radio-group": radioGroupKeyCases,
  "toggle-group": toggleGroupKeyCases,
} as const satisfies Record<string, readonly RovingKeyCase[]>
const activationTables = {
  checkbox: checkboxKeyCases,
  switch: switchKeyCases,
  toggle: toggleKeyCases,
} as const satisfies Record<string, readonly ActivationCase[]>
const menuTables = { menu: menuKeyCases } as const
const selectTables = { select: selectKeyCases } as const
const tables = {
  ...rovingTables,
  ...activationTables,
  ...menuTables,
  ...selectTables,
}
type RovingComponent = keyof typeof rovingTables
type ActivationComponent = keyof typeof activationTables
type Component = RovingComponent | ActivationComponent | "menu" | "select"
const isActivation = (component: Component): component is ActivationComponent =>
  component in activationTables

/**
 * Every host starts with `start` selected, as the cases require. ToggleGroup starts empty instead: the test's click on
 * `start` presses it, where a click on an already pressed item would release it.
 */
function Host({
  component,
  c,
}: {
  component: RovingComponent
  c: RovingKeyCase
}) {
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

/**
 * A single control labelled `control`, mounted one press away from the case's `start`, so the test's click that
 * focuses it also leaves it in `start`. Indeterminate and disabled cases can't start that way; the test skips them.
 */
function ActivationHost({
  component,
  c,
}: {
  component: ActivationComponent
  c: ActivationCase
}) {
  const mounted = c.start !== true
  switch (component) {
    case "checkbox":
      return <Checkbox aria-label="control" defaultChecked={mounted} />
    case "switch":
      return <Switch aria-label="control" defaultChecked={mounted} />
    case "toggle":
      return (
        <Toggle aria-label="control" defaultPressed={mounted}>
          B
        </Toggle>
      )
  }
}

/** Native menus take data props: the shared fixture becomes `actions`, with the checkbox item's state kept here. */
function menuActions(
  nodes: readonly MenuNode[],
  checked: readonly string[],
  toggle: (label: string) => void
): MenuAction[] {
  return nodes.map((node) => ({
    value: node.value,
    label: node.label,
    disabled: node.disabled,
    ...(node.kind === "checkbox" && {
      checkRole: "checkbox" as const,
      checked: checked.includes(node.label),
      onSelect: () => toggle(node.label),
    }),
    children: node.items && menuActions(node.items, checked, toggle),
  }))
}

/** The labels each menu level shows, so the test can count open levels: top-level items, then submenu items. */
export function menuLevelLabels(c: MenuKeyCase) {
  const menus = menuFixtures[c.fixture].menus
  const top = menus.flatMap((menu) => menu.items.map((item) => item.label))
  const sub = menus.flatMap((menu) =>
    menu.items.flatMap((item) => item.items?.map((child) => child.label) ?? [])
  )
  const checkable = menus.flatMap((menu) =>
    menu.items
      .filter((item) => item.kind === "checkbox")
      .map((item) => item.label)
  )
  return { top, sub, checkable, triggers: menus.map((menu) => menu.trigger) }
}

function MenuHost({ c }: { c: MenuKeyCase }) {
  const [checked, setChecked] = useState<string[]>([])
  const toggle = (label: string) =>
    setChecked((list) =>
      list.includes(label) ? list.filter((x) => x !== label) : [...list, label]
    )
  const menus = menuFixtures[c.fixture].menus.map((menu) => ({
    label: menu.trigger,
    disabled: menu.disabled,
    actions: menuActions(menu.items, checked, toggle),
  }))
  return c.fixture === "menubar" ? (
    <Menubar menus={menus} />
  ) : (
    <DropdownMenu {...menus[0]} />
  )
}

/**
 * Native Select takes data props and a required value, so "nothing selected" is the empty string. The current value
 * is published in `harness-value` for the test, as typeahead on the closed trigger changes it without opening.
 */
function SelectHost({ c }: { c: SelectKeyCase }) {
  const [value, setValue] = useState(c.value ?? "")
  return (
    <View style={{ gap: 8, alignSelf: "flex-start", minWidth: 220 }}>
      <Select
        label="Fruit"
        hideLabel
        value={value}
        options={selectFixtures[c.fixture]}
        onValueChange={setValue}
        testID="harness-select-trigger"
      />
      <Text testID="harness-value" accessibilityLabel={value}>
        {value || "None"}
      </Text>
    </View>
  )
}

function Harness() {
  const p = usePalette()
  const [component, setComponent] = useState<Component>("tabs")
  const [index, setIndex] = useState(0)
  const cases: readonly (
    | RovingKeyCase
    | ActivationCase
    | MenuKeyCase
    | SelectKeyCase
  )[] = tables[component]
  const c = cases[index % cases.length]
  const published = JSON.stringify({
    component,
    index,
    count: cases.length,
    ...c,
    // Activation states can be booleans or "indeterminate"; strings keep the JSON one shape for Swift.
    ...("expected" in c && {
      start: String(c.start),
      expected: String(c.expected),
    }),
    // Select pauses become "wait:<ms>" strings, and options carry their labels so the test can find rows.
    ...("steps" in c && {
      keys: c.steps.map((step) =>
        typeof step === "string"
          ? step
          : "wait" in step
            ? `wait:${step.wait}`
            : step.type
      ),
      labels: Object.fromEntries(
        selectFixtures[c.fixture].map((option) => [option.value, option.label])
      ),
      highlighted: c.highlighted ?? null,
    }),
    // Menu pauses become "wait:<ms>" strings, so every key is a string for Swift.
    ...("keys" in c &&
      "fixture" in c && {
        keys: c.keys.map((step) =>
          typeof step === "string" ? step : `wait:${step.wait}`
        ),
        checked: c.checked ?? null,
        ...menuLevelLabels(c),
      }),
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
      {/* Menu and Select cases start with focus here: the test clicks it, then Tab moves focus to the trigger. */}
      {(component === "menu" || component === "select") && (
        <Button testID="harness-before" variant="outline">
          Before
        </Button>
      )}
      <Direction direction={("direction" in c && c.direction) || "ltr"}>
        {component === "select" ? (
          <SelectHost key={`select-${index}`} c={c as SelectKeyCase} />
        ) : component === "menu" ? (
          <MenuHost key={`menu-${index}`} c={c as MenuKeyCase} />
        ) : isActivation(component) ? (
          <ActivationHost
            key={`${component}-${index}`}
            component={component}
            c={c as ActivationCase}
          />
        ) : (
          <Host
            key={`${component}-${index}`}
            component={component}
            c={c as RovingKeyCase}
          />
        )}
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
