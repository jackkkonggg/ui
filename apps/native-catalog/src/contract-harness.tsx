/**
 * Mounts one shared keyboard case at a time so the macOS XCUITests can replay the full vega-ui case tables against the
 * real native hosts. The app shows it instead of the catalog when launched with `--contract-harness`. Each case is
 * published as JSON in `harness-case`, so the tests read cases from the bundle rather than a copy that could drift.
 * Roving cases cover Tabs, RadioGroup and ToggleGroup; activation cases cover Checkbox, Switch and Toggle; menu cases
 * cover DropdownMenu and Menubar; Select cases cover Select; overlay cases cover Dialog, Sheet, Drawer, Popover,
 * AlertDialog, Tooltip and HoverCard, as far as the native hosts can play them (see `nativeOverlaySkip`); slider cases
 * cover Slider; calendar cases cover Calendar, as far as it can play them (see `nativeCalendarSkip`).
 */
import React, { useRef, useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Calendar,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Direction,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  OverlayHost,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  VegaAppearanceProvider,
  usePalette,
} from "@jackkkonggg/vega-native"
import type { ActivationCase } from "@jackkkonggg/vega-ui/activation"
import {
  caseWeekStart,
  type CalendarKeyCase,
  type CalendarValue,
} from "@jackkkonggg/vega-ui/calendar"
import { calendarKeyCases } from "@jackkkonggg/vega-ui/calendar/contract-cases"
import { checkboxKeyCases } from "@jackkkonggg/vega-ui/checkbox/contract-cases"
import {
  menuTypeaheadTimeout,
  type MenuKeyCase,
  type MenuNode,
} from "@jackkkonggg/vega-ui/menu"
import {
  menuFixtures,
  menuKeyCases,
} from "@jackkkonggg/vega-ui/menu/contract-cases"
import {
  overlayFixtureClose,
  type OverlayCase,
  type OverlayKind,
  type OverlayOptions,
} from "@jackkkonggg/vega-ui/overlay"
import { overlayCases } from "@jackkkonggg/vega-ui/overlay/contract-cases"
import { radioGroupKeyCases } from "@jackkkonggg/vega-ui/radio-group/contract-cases"
import type { RovingKeyCase } from "@jackkkonggg/vega-ui/roving"
import type { SelectKeyCase } from "@jackkkonggg/vega-ui/select"
import {
  selectFixtures,
  selectKeyCases,
} from "@jackkkonggg/vega-ui/select/contract-cases"
import type { SliderKeyCase, SliderValue } from "@jackkkonggg/vega-ui/slider"
import { sliderKeyCases } from "@jackkkonggg/vega-ui/slider/contract-cases"
import { switchKeyCases } from "@jackkkonggg/vega-ui/switch/contract-cases"
import { tabsKeyCases } from "@jackkkonggg/vega-ui/tabs/contract-cases"
import { toggleGroupKeyCases } from "@jackkkonggg/vega-ui/toggle-group/contract-cases"
import { toggleKeyCases } from "@jackkkonggg/vega-ui/toggle/contract-cases"
import { AccessibilityInfo, Platform, View } from "react-native"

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
/**
 * Why XCUITest can't replay a typeahead pause, or `undefined` when it can. Each typed key takes XCUITest a few tens of
 * milliseconds, so a pause just under the 500 ms timeout can land just over it.
 */
export function nativeTypeaheadSkip(
  steps: readonly (string | { wait: number } | object)[]
): string | undefined {
  const near = steps.some(
    (step) =>
      typeof step === "object" &&
      "wait" in step &&
      Math.abs(step.wait - menuTypeaheadTimeout) < 100
  )
  if (near)
    return "a pause within 100 ms of the 500 ms typeahead timeout is finer than XCUITest's key timing"
  return undefined
}
const menuTables = {
  menu: menuKeyCases.filter((c) => !nativeTypeaheadSkip(c.keys)),
} as const
const selectTables = {
  select: selectKeyCases.filter((c) => !nativeTypeaheadSkip(c.steps)),
} as const
/** Why native Slider can't start a slider case with a click, or `undefined` when it can. */
export function nativeSliderSkip(c: SliderKeyCase): string | undefined {
  const value = c.props.defaultValue
  if (Array.isArray(value) && new Set(value).size < value.length)
    return "stacked thumbs overlap, so a click lands on the top thumb and can't pick the case's thumb"
  return undefined
}
const sliderTables = {
  slider: sliderKeyCases.filter((c) => !nativeSliderSkip(c)),
} as const

/**
 * Why native Calendar can't play a calendar case, or `undefined` when it can. The direction doc lists these as gaps;
 * the model and the web host play every case.
 */
export function nativeCalendarSkip(c: CalendarKeyCase): string | undefined {
  // The test focuses the start day by clicking it, which also picks it. A single date picked again changes nothing,
  // but in these modes the click itself would change the selection.
  if (c.props.mode === "multiple" || c.props.mode === "range")
    return "the click that focuses the start day picks it, starting a range or adding a date"
  if (c.props.deselectable && c.props.defaultValue === c.start)
    return "the click that focuses the start day picks it, clearing a deselectable date"
  return undefined
}
/**
 * The case as the native test can see it. The click that focuses the start day picks it before the log is read, so
 * when the case's first change picks the start day, that pick is already made and picking it again changes nothing.
 */
function afterStartClick(c: CalendarKeyCase): CalendarKeyCase {
  const clickPicks =
    !c.props.readOnly &&
    !c.props.unavailable?.includes(c.start) &&
    c.props.defaultValue !== c.start
  return clickPicks && c.changes[0] === c.start
    ? { ...c, changes: c.changes.slice(1) }
    : c
}
const calendarTables = {
  calendar: calendarKeyCases
    .filter((c) => !nativeCalendarSkip(c))
    .map(afterStartClick),
} as const

/**
 * Why the native hosts can't play an overlay case, or `undefined` when they can. The direction doc lists these as
 * gaps; the model and the web host play every case.
 */
export function nativeOverlaySkip(c: OverlayCase): string | undefined {
  if (c.steps.some((step) => step === "hover" || step === "unhover"))
    return "XCUITest can't hold the pointer still long enough to time hover delays"
  const answers = c.kind === "alert-dialog"
  const hover = c.kind === "tooltip" || c.kind === "hover-card"
  if (hover && c.steps.some((step) => step === "Tab" || step === "Shift+Tab"))
    return "native HoverCard content isn't in the key-view loop"
  if (c.steps.some((step) => typeof step !== "string" && step.wait % 100))
    return "a 599 ms boundary is finer than XCUITest's timing"
  if (
    !answers &&
    !hover &&
    c.steps.some((step) => step === "Tab" || step === "Shift+Tab")
  )
    return "native Dialog, Sheet, Drawer and Popover leave Tab inside the content to AppKit's key-view loop"
  return undefined
}
const overlayTables = {
  overlay: overlayCases.filter((c) => !nativeOverlaySkip(c)),
} as const
const tables = {
  ...rovingTables,
  ...activationTables,
  ...menuTables,
  ...selectTables,
  ...sliderTables,
  ...calendarTables,
  ...overlayTables,
}
type RovingComponent = keyof typeof rovingTables
type ActivationComponent = keyof typeof activationTables
type Component =
  | RovingComponent
  | ActivationComponent
  | "menu"
  | "select"
  | "slider"
  | "calendar"
  | "overlay"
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
          aria-label="Harness radio group"
          defaultValue={c.start}
          style={
            c.orientation === "horizontal"
              ? { flexDirection: "row" }
              : undefined
          }
        >
          {c.items.map((item) => (
            <Field key={item.value} orientation="horizontal">
              <RadioGroupItem value={item.value} disabled={item.disabled} />
              <FieldLabel>{item.value}</FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      )
    case "toggle-group":
      return (
        <ToggleGroup
          aria-label="Harness toggle group"
          value={toggled}
          onValueChange={setToggled}
          orientation={c.orientation}
        >
          {c.items.map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              // A label unlike the visible text, so the tests find the button rather than its text.
              aria-label={`Toggle ${item.value}`}
            >
              {item.value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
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

/** The shared fixture's items as menu parts, with the checkbox items' state kept by the host. */
function MenuNodes({
  nodes,
  checked,
  toggle,
}: {
  nodes: readonly MenuNode[]
  checked: readonly string[]
  toggle: (label: string) => void
}) {
  return nodes.map((node) =>
    node.items ? (
      <DropdownMenuSub key={node.value}>
        <DropdownMenuSubTrigger disabled={node.disabled}>
          {node.label}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <MenuNodes nodes={node.items} checked={checked} toggle={toggle} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    ) : node.kind === "checkbox" ? (
      <DropdownMenuCheckboxItem
        key={node.value}
        disabled={node.disabled}
        checked={checked.includes(node.label)}
        onCheckedChange={() => toggle(node.label)}
      >
        {node.label}
      </DropdownMenuCheckboxItem>
    ) : (
      <DropdownMenuItem key={node.value} disabled={node.disabled}>
        {node.label}
      </DropdownMenuItem>
    )
  )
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
  const menus = menuFixtures[c.fixture].menus
  const content = (items: readonly MenuNode[]) => (
    <DropdownMenuContent>
      <MenuNodes nodes={items} checked={checked} toggle={toggle} />
    </DropdownMenuContent>
  )
  return c.fixture === "menubar" ? (
    <Menubar>
      {menus.map((menu) => (
        <MenubarMenu key={menu.trigger}>
          <MenubarTrigger disabled={menu.disabled}>
            {menu.trigger}
          </MenubarTrigger>
          {content(menu.items)}
        </MenubarMenu>
      ))}
    </Menubar>
  ) : (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={menus[0].disabled}>
        {menus[0].trigger}
      </DropdownMenuTrigger>
      {content(menus[0].items)}
    </DropdownMenu>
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
        value={value}
        onValueChange={setValue}
        testID="harness-select-trigger"
      >
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {selectFixtures[c.fixture].map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {/* An empty label would fall back to the visible text, so "nothing selected" is published as `null`. */}
      <Text
        testID="harness-value"
        accessibilityLabel={JSON.stringify(value || null)}
      >
        {value || "None"}
      </Text>
    </View>
  )
}

/**
 * Native Slider with the case's props. Thumbs are named `thumb-0` and `thumb-1` for the test to click, and every
 * `onValueChange` and `onValueCommit` value is published as JSON in `harness-value`.
 */
function SliderHost({ c }: { c: SliderKeyCase }) {
  const [log, setLog] = useState<{
    changes: SliderValue[]
    commits: SliderValue[]
  }>({ changes: [], commits: [] })
  const json = JSON.stringify(log)
  return (
    <View style={{ gap: 8, width: 320 }}>
      <Slider<SliderValue>
        {...c.props}
        aria-label="slider"
        thumbLabels={["thumb-0", "thumb-1"]}
        onValueChange={(value) =>
          setLog((l) => ({ ...l, changes: [...l.changes, value] }))
        }
        onValueCommit={(value) =>
          setLog((l) => ({ ...l, commits: [...l.commits, value] }))
        }
      />
      <Text testID="harness-value" accessibilityLabel={json}>
        {json}
      </Text>
    </View>
  )
}

/**
 * Native Calendar showing the case's start month, with every `onValueChange` and `onMonthChange` value published as
 * JSON in `harness-value`. Days are named `day-<date>` for the test to click. The test's click on `start` picks it,
 * so the test compares only what the keys add after the click.
 */
function CalendarHost({ c }: { c: CalendarKeyCase }) {
  const [log, setLog] = useState<{
    changes: CalendarValue[]
    months: string[]
  }>({ changes: [], months: [] })
  const json = JSON.stringify(log)
  return (
    <View style={{ gap: 8, width: 320 }}>
      <Calendar
        {...c.props}
        mode="single"
        defaultValue={
          typeof c.props.defaultValue === "string" ? c.props.defaultValue : null
        }
        defaultMonth={c.start.slice(0, 7)}
        weekStartsOn={caseWeekStart(c)}
        onValueChange={(date) =>
          setLog((l) => ({ ...l, changes: [...l.changes, date] }))
        }
        onMonthChange={(next) =>
          setLog((l) => ({ ...l, months: [...l.months, next] }))
        }
      />
      <Text testID="harness-value" accessibilityLabel={json}>
        {json}
      </Text>
    </View>
  )
}

/** Text that shows only while each kind of overlay is open, so the test can tell open from closed. */
const overlayOpenProbe: Record<OverlayKind, string> = {
  dialog: "Title",
  sheet: "Title",
  drawer: "Title",
  popover: "Title",
  "alert-dialog": "Delete?",
  tooltip: "Add to library",
  "hover-card": "Card body",
}

/**
 * Each kind's fixture is the shared one (`overlayFixtureStops`): a trigger labelled `trigger`, and content with the
 * focusable `first` and `second` buttons and a `close` Close part, or an alert dialog's `cancel` and `action`.
 */
function OverlayFixture({
  kind,
  options = {},
}: {
  kind: OverlayKind
  options?: OverlayOptions
}) {
  const { modal, dismissible, delay, closeDelay } = options
  const body = (
    <>
      <Text>Body</Text>
      <Button variant="outline">first</Button>
      <Button variant="outline">second</Button>
    </>
  )
  const panel = (
    Title: React.ComponentType<{ children?: React.ReactNode }>,
    Close: React.ComponentType<{ children?: React.ReactNode }>
  ) => (
    <>
      <Title>Title</Title>
      {body}
      <Close>close</Close>
    </>
  )
  switch (kind) {
    case "dialog":
      return (
        <Dialog modal={modal} dismissible={dismissible}>
          <DialogTrigger>trigger</DialogTrigger>
          <DialogContent showCloseButton={false}>
            {panel(DialogTitle, DialogClose)}
          </DialogContent>
        </Dialog>
      )
    case "sheet":
      return (
        <Sheet modal={modal} dismissible={dismissible}>
          <SheetTrigger>trigger</SheetTrigger>
          <SheetContent showCloseButton={false}>
            {panel(SheetTitle, SheetClose)}
          </SheetContent>
        </Sheet>
      )
    case "drawer":
      return (
        <Drawer modal={modal !== false} dismissible={dismissible}>
          <DrawerTrigger>trigger</DrawerTrigger>
          <DrawerContent>{panel(DrawerTitle, DrawerClose)}</DrawerContent>
        </Drawer>
      )
    case "popover":
      return (
        <Popover modal={modal}>
          <PopoverTrigger>trigger</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Title</PopoverTitle>
            {body}
          </PopoverContent>
        </Popover>
      )
    case "alert-dialog":
      return (
        <AlertDialog>
          <AlertDialogTrigger>trigger</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete?</AlertDialogTitle>
              <AlertDialogDescription>
                This can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>cancel</AlertDialogCancel>
              <AlertDialogAction>action</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )
    case "tooltip":
      return (
        <Tooltip delay={delay} closeDelay={closeDelay}>
          <TooltipTrigger>trigger</TooltipTrigger>
          <TooltipContent>Add to library</TooltipContent>
        </Tooltip>
      )
    case "hover-card":
      return (
        <HoverCard delay={delay} closeDelay={closeDelay}>
          <HoverCardTrigger>trigger</HoverCardTrigger>
          <HoverCardContent>
            Card body
            <Button variant="outline">inner</Button>
          </HoverCardContent>
        </HoverCard>
      )
  }
}

function OutsideButton() {
  const ref = useRef<View>(null)
  return (
    <Button
      ref={ref}
      variant="outline"
      onClick={() => {
        // A click focuses a button on web; AppKit needs the accessibility event too for the focus to be reported.
        if (Platform.OS !== "macos" || !ref.current) return
        ref.current.focus()
        AccessibilityInfo.sendAccessibilityEvent(ref.current, "focus")
      }}
    >
      outside
    </Button>
  )
}

function Harness() {
  const p = usePalette()
  const [component, setComponent] = useState<Component>("tabs")
  const [index, setIndex] = useState(0)
  const before = useRef<View>(null)
  const cases: readonly (
    | RovingKeyCase
    | ActivationCase
    | MenuKeyCase
    | SelectKeyCase
    | SliderKeyCase
    | CalendarKeyCase
    | OverlayCase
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
    // Slider keys become "shift+<key>" strings when Shift is held.
    ...("props" in c && {
      keys: c.keys.map(({ key, shift }) => (shift ? `shift+${key}` : key)),
      thumb: ("thumb" in c && c.thumb) || 0,
      disabled: !!("disabled" in c.props && c.props.disabled),
    }),
    // Overlay pauses become "wait:<ms>" strings, and each case names the text that shows while it's open.
    ...("kind" in c && {
      keys: c.steps.map((step) =>
        typeof step === "string" ? step : `wait:${step.wait}`
      ),
      openProbe: overlayOpenProbe[c.kind],
      closeControl: overlayFixtureClose[c.kind],
    }),
    // Select pauses become "wait:<ms>" strings, and options carry their labels so the test can find rows.
    ...("steps" in c &&
      "fixture" in c && {
        keys: c.steps.map((step) =>
          typeof step === "string"
            ? step
            : "wait" in step
              ? `wait:${step.wait}`
              : step.type
        ),
        labels: Object.fromEntries(
          selectFixtures[c.fixture].map((option) => [
            option.value,
            option.label,
          ])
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
            onClick={() => {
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
          onClick={() => setIndex((i) => i + 1)}
        >
          Next case
        </Button>
      </View>
      <Text testID="harness-case" accessibilityLabel={published}>
        {c.name}
      </Text>
      {/* Menu, Select and overlay cases start with focus here: the test clicks it, which focuses it (a press doesn't
          focus a button on macOS by itself), then Tab moves focus to the trigger. */}
      {(component === "menu" ||
        component === "select" ||
        component === "overlay") && (
        <Button
          ref={before}
          testID="harness-before"
          variant="outline"
          onClick={() => {
            if (Platform.OS === "macos") before.current?.focus()
          }}
        >
          Before
        </Button>
      )}
      <Direction direction={("direction" in c && c.direction) || "ltr"}>
        {component === "overlay" ? (
          <View style={{ flexDirection: "row", gap: 8 }}>
            <OverlayFixture
              key={`overlay-${index}`}
              kind={(c as OverlayCase).kind}
              options={(c as OverlayCase).options}
            />
            {/* Beside the trigger, clear of a panel that opens below it, for a press outside to land on. */}
            <OutsideButton />
          </View>
        ) : component === "select" ? (
          <SelectHost key={`select-${index}`} c={c as SelectKeyCase} />
        ) : component === "calendar" ? (
          <CalendarHost key={`calendar-${index}`} c={c as CalendarKeyCase} />
        ) : component === "slider" ? (
          <SliderHost key={`slider-${index}`} c={c as SliderKeyCase} />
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
      {/* Menus, Select and the overlays present their panels through OverlayHost, as the catalog does. */}
      <OverlayHost>
        <Harness />
      </OverlayHost>
    </VegaAppearanceProvider>
  )
}
