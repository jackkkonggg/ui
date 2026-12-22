// @vitest-environment jsdom

import type { ComponentProps } from "react"
import { checkboxKeyCases } from "@jackkkonggg/vega-ui/checkbox/contract-cases"
import type {
  ComponentContracts,
  Expect,
  Meets,
} from "@jackkkonggg/vega-ui/conformance"
import { switchKeyCases } from "@jackkkonggg/vega-ui/switch/contract-cases"
import { toggleKeyCases } from "@jackkkonggg/vega-ui/toggle/contract-cases"
import { describe, expect, it } from "vitest"

import type * as AccordionModule from "./bases/ui-sdk/ui/accordion"
import type * as AlertModule from "./bases/ui-sdk/ui/alert"
import type * as AlertDialogModule from "./bases/ui-sdk/ui/alert-dialog"
import type * as AspectRatioModule from "./bases/ui-sdk/ui/aspect-ratio"
import type * as AvatarModule from "./bases/ui-sdk/ui/avatar"
import type * as BadgeModule from "./bases/ui-sdk/ui/badge"
import type * as BreadcrumbModule from "./bases/ui-sdk/ui/breadcrumb"
import type * as ButtonModule from "./bases/ui-sdk/ui/button"
import type * as ButtonGroupModule from "./bases/ui-sdk/ui/button-group"
import type * as CalendarModule from "./bases/ui-sdk/ui/calendar"
import type * as CarouselModule from "./bases/ui-sdk/ui/carousel"
import type * as CheckboxModule from "./bases/ui-sdk/ui/checkbox"
import { Checkbox } from "./bases/ui-sdk/ui/checkbox"
import type * as CollapsibleModule from "./bases/ui-sdk/ui/collapsible"
import type * as ComboboxModule from "./bases/ui-sdk/ui/combobox"
import type * as CommandModule from "./bases/ui-sdk/ui/command"
import type * as ContextMenuModule from "./bases/ui-sdk/ui/context-menu"
import type * as DialogModule from "./bases/ui-sdk/ui/dialog"
import type * as DrawerModule from "./bases/ui-sdk/ui/drawer"
import type * as DropdownMenuModule from "./bases/ui-sdk/ui/dropdown-menu"
import type * as EmptyModule from "./bases/ui-sdk/ui/empty"
import type * as FieldModule from "./bases/ui-sdk/ui/field"
import type * as HoverCardModule from "./bases/ui-sdk/ui/hover-card"
import type * as InputModule from "./bases/ui-sdk/ui/input"
import type * as InputOtpModule from "./bases/ui-sdk/ui/input-otp"
import type * as ItemModule from "./bases/ui-sdk/ui/item"
import type * as KbdModule from "./bases/ui-sdk/ui/kbd"
import type * as LabelModule from "./bases/ui-sdk/ui/label"
import type * as MenubarModule from "./bases/ui-sdk/ui/menubar"
import type * as NavigationMenuModule from "./bases/ui-sdk/ui/navigation-menu"
import type * as PaginationModule from "./bases/ui-sdk/ui/pagination"
import type * as PopoverModule from "./bases/ui-sdk/ui/popover"
import type * as ProgressModule from "./bases/ui-sdk/ui/progress"
import type * as RadioGroupModule from "./bases/ui-sdk/ui/radio-group"
import type * as ResizableModule from "./bases/ui-sdk/ui/resizable"
import type * as SelectModule from "./bases/ui-sdk/ui/select"
import type * as SeparatorModule from "./bases/ui-sdk/ui/separator"
import type * as SheetModule from "./bases/ui-sdk/ui/sheet"
import type * as SliderModule from "./bases/ui-sdk/ui/slider"
import type * as SpinnerModule from "./bases/ui-sdk/ui/spinner"
import type * as SwitchModule from "./bases/ui-sdk/ui/switch"
import { Switch } from "./bases/ui-sdk/ui/switch"
import type * as TabsModule from "./bases/ui-sdk/ui/tabs"
import type * as ToggleModule from "./bases/ui-sdk/ui/toggle"
import { Toggle } from "./bases/ui-sdk/ui/toggle"
import type * as ToggleGroupModule from "./bases/ui-sdk/ui/toggle-group"
import type * as TooltipModule from "./bases/ui-sdk/ui/tooltip"
import {
  installContractHarness,
  replayActivationOnWeb,
} from "./contract-harness"

type WebModules = typeof AccordionModule &
  typeof AlertModule &
  typeof AlertDialogModule &
  typeof AspectRatioModule &
  typeof AvatarModule &
  typeof BadgeModule &
  typeof BreadcrumbModule &
  typeof ButtonModule &
  typeof ButtonGroupModule &
  typeof CalendarModule &
  typeof CarouselModule &
  typeof CheckboxModule &
  typeof CollapsibleModule &
  typeof ComboboxModule &
  typeof CommandModule &
  typeof ContextMenuModule &
  typeof DialogModule &
  typeof DrawerModule &
  typeof DropdownMenuModule &
  typeof EmptyModule &
  typeof FieldModule &
  typeof HoverCardModule &
  typeof InputModule &
  typeof InputOtpModule &
  typeof ItemModule &
  typeof KbdModule &
  typeof LabelModule &
  typeof MenubarModule &
  typeof NavigationMenuModule &
  typeof PaginationModule &
  typeof PopoverModule &
  typeof ProgressModule &
  typeof RadioGroupModule &
  typeof ResizableModule &
  typeof SelectModule &
  typeof SeparatorModule &
  typeof SheetModule &
  typeof SliderModule &
  typeof SpinnerModule &
  typeof SwitchModule &
  typeof TabsModule &
  typeof ToggleModule &
  typeof ToggleGroupModule &
  typeof TooltipModule

// These take a type argument, and callers use strings.
type WebHosts = Omit<WebModules, "Combobox" | "Select"> & {
  Combobox: typeof ComboboxModule.Combobox<string>
  Select: typeof SelectModule.Select<string>
}

// ui-sdk types these two callbacks as receiving more than the contract promises: `"indeterminate"`, which only a form
// reset emits, and `null`, which only an imperative `select(null)` does. So they are checked for what they receive.
type WebContracts = Omit<ComponentContracts, "Checkbox" | "Tabs"> & {
  Checkbox: Omit<ComponentContracts["Checkbox"], "onCheckedChange">
  Tabs: Omit<ComponentContracts["Tabs"], "onValueChange">
}
type Receives<Callback, Value> = Callback extends (
  value: infer Received,
  ...rest: never
) => void
  ? [Value] extends [Received]
    ? true
    : Received
  : never

/** The web components accept their contracts, so dropping or retyping a contract prop fails `pnpm typecheck`. */
export type WebMeetsContracts = [
  Expect<Meets<WebHosts, WebContracts>>,
  Expect<
    Receives<
      NonNullable<ComponentProps<typeof Checkbox>["onCheckedChange"]>,
      boolean
    >
  >,
  Expect<
    Receives<
      NonNullable<ComponentProps<typeof TabsModule.Tabs>["onValueChange"]>,
      string
    >
  >,
]

installContractHarness()

describe("web Checkbox meets the Checkbox keyboard contract", () => {
  it.each(checkboxKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Checkbox
        aria-label="control"
        defaultChecked={c.start}
        disabled={c.disabled}
      />
    )
    expect(state).toEqual(c.expected)
  })
})

describe("web Switch meets the Switch keyboard contract", () => {
  it.each(switchKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Switch
        aria-label="control"
        defaultChecked={c.start === true}
        disabled={c.disabled}
      />
    )
    expect(state).toEqual(c.expected)
  })
})

describe("web Toggle meets the Toggle keyboard contract", () => {
  it.each(toggleKeyCases)("$name", async (c) => {
    const state = await replayActivationOnWeb(
      c,
      <Toggle
        aria-label="control"
        defaultPressed={c.start === true}
        disabled={c.disabled}
      >
        B
      </Toggle>
    )
    expect(state).toEqual(c.expected)
  })
})
