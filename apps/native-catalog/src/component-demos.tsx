import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View } from "react-native"

import type { Page } from "./catalog-model"
import { ChartPreview } from "./demos/chart"
import {
  Attachments,
  Bubbles,
  CodeSample,
  Markers,
  Messages,
  MessageScrollerDemo,
  TraceSteps,
} from "./demos/conversation"
import {
  AlertPreview,
  AspectPreview,
  AvatarPreview,
  BadgePreview,
  CardPreview,
  DataTablePreview,
  DirectionPreview,
  EmptyPreview,
  ItemPreview,
  SkeletonPreview,
  SpinnerPreview,
  TablePreview,
} from "./demos/display"
import { PaymentFields, ProfileForm, QuestionnairePreview } from "./demos/forms"
import { FormatGroup } from "./demos/group-examples"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./demos/layout"
import {
  BreadcrumbDemo,
  ButtonGroupDemo,
  CarouselDemo,
  Order,
  PaginationDemo,
  Panels,
  SidebarSample,
  Tags,
} from "./demos/navigation"
import { NavigationMenuDemo } from "./demos/navigation-menu"
import {
  AlertDialogDemo,
  CommandPreview,
  ContextMenuDemo,
  DialogDemo,
  DrawerDemo,
  DropdownMenuDemo,
  HoverCardDemo,
  MenubarDemo,
  PopoverDemo,
  SheetDemo,
  SonnerDemo,
  ToastDemo,
  TooltipDemo,
} from "./demos/overlays"
import { TypographyPreview } from "./demos/typography"
import { SelectDemo } from "./pilot-pages"

function InputDemo() {
  const [value, set] = useState("")
  return (
    <V.Field>
      <V.FieldLabel>API Key</V.FieldLabel>
      <V.Input
        aria-label="API Key"
        secureTextEntry
        placeholder="sk-..."
        value={value}
        onValueChange={set}
      />
      <V.FieldDescription>
        Your API key is encrypted and stored securely.
      </V.FieldDescription>
    </V.Field>
  )
}

function LabelDemo() {
  const [checked, toggle] = useState(false)
  return (
    <DemoRow>
      <V.Field orientation="horizontal" style={{ gap: 8 }}>
        <V.Checkbox checked={checked} onCheckedChange={toggle} />
        <V.Label>Accept terms and conditions</V.Label>
      </V.Field>
    </DemoRow>
  )
}

function TextareaDemo() {
  const [value, set] = useState("")
  return (
    <V.Textarea
      aria-label="Message"
      placeholder="Type your message here."
      value={value}
      onValueChange={set}
    />
  )
}

function InputGroupDemo() {
  const [value, set] = useState("")
  return (
    <DemoFrame width={320}>
      <V.InputGroup style={{ paddingHorizontal: 8 }}>
        <V.InputGroupInput
          aria-label="Search"
          placeholder="Search..."
          value={value}
          onChangeText={set}
        />
        <V.InputGroupAddon>
          <DemoIcon name="MagnifyingGlass" muted />
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {<Hint>12 results</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}

function InputOtpDemo() {
  const [value, set] = useState("123456")
  return (
    <DemoRow>
      <V.InputOTP
        aria-label="Verification code"
        maxLength={6}
        value={value}
        onValueChange={set}
      >
        <V.InputOTPGroup>
          <V.InputOTPSlot index={0} />
          <V.InputOTPSlot index={1} />
          <V.InputOTPSlot index={2} />
        </V.InputOTPGroup>
        <V.InputOTPSeparator />
        <V.InputOTPGroup>
          <V.InputOTPSlot index={3} />
          <V.InputOTPSlot index={4} />
          <V.InputOTPSlot index={5} />
        </V.InputOTPGroup>
      </V.InputOTP>
    </DemoRow>
  )
}

function CheckboxDemo() {
  const desktop = useWindowDimensions().width >= 768
  const [terms, setTerms] = useState(false),
    [confirmed, setConfirmed] = useState(true),
    [notifications, setNotifications] = useState(false)
  return (
    <View style={{ gap: 28 }}>
      <V.Field orientation="horizontal">
        <V.Checkbox checked={terms} onCheckedChange={setTerms} />
        <V.Label>Accept terms and conditions</V.Label>
      </V.Field>
      <V.Field orientation="horizontal">
        <V.Checkbox checked={confirmed} onCheckedChange={setConfirmed} />
        <V.FieldContent>
          <V.FieldLabel>Accept terms and conditions</V.FieldLabel>
          <V.FieldDescription>
            By clicking this checkbox, you agree to the terms.
          </V.FieldDescription>
        </V.FieldContent>
      </V.Field>
      <V.Field orientation="horizontal">
        <V.Checkbox disabled checked={false} onCheckedChange={() => {}} />
        <V.FieldLabel>Enable notifications</V.FieldLabel>
      </V.Field>
      <V.FieldLabel>
        <V.Field orientation="horizontal">
          <V.Checkbox
            checked={notifications}
            onCheckedChange={setNotifications}
          />
          <V.FieldContent>
            <V.FieldTitle>Enable notifications</V.FieldTitle>
            <V.FieldDescription>
              {desktop
                ? "You can enable or disable\nnotifications at any time."
                : "You can enable or disable notifications at any time."}
            </V.FieldDescription>
          </V.FieldContent>
        </V.Field>
      </V.FieldLabel>
    </View>
  )
}

const tabPages = [
  {
    value: "overview",
    label: "Overview",
    description:
      "View your key metrics and recent project activity. Track progress across all your active projects.",
    summary: "You have 12 active projects and 3 pending tasks.",
  },
  {
    value: "analytics",
    label: "Analytics",
    description:
      "Track performance and user engagement metrics. Monitor trends and identify growth opportunities.",
    summary: "Page views are up 25% compared to last month.",
  },
  {
    value: "reports",
    label: "Reports",
    description:
      "Generate and download your detailed reports. Export data in multiple formats for analysis.",
    summary: "You have 5 reports ready and available to export.",
  },
  {
    value: "settings",
    label: "Settings",
    description:
      "Manage your account preferences and options. Customize your experience to fit your needs.",
    summary: "Configure notifications, security, and themes.",
  },
]
function ProjectTabs() {
  // Let the tab strip use the trailing preview gutter on narrow screens.
  const overhang = useWindowDimensions().width < 480 ? 24 : 0
  const [page, set] = useState("overview"),
    tab = tabPages.find((x) => x.value === page)!
  return (
    <DemoFrame width={400}>
      <View style={{ marginEnd: -overhang }}>
        <V.Tabs value={page} onValueChange={set}>
          <V.TabsList aria-label="Project">
            {tabPages.map((item) => (
              <V.TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </V.TabsTrigger>
            ))}
          </V.TabsList>
          <V.Card style={{ padding: 15, gap: 16, marginEnd: overhang }}>
            <View style={{ gap: 4 }}>
              <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
                {tab.label}
              </V.Text>
              <Hint>{tab.description}</Hint>
            </View>
            <Hint>{tab.summary}</Hint>
          </V.Card>
        </V.Tabs>
      </View>
    </DemoFrame>
  )
}
function ProgressDemo() {
  const [amount, set] = useState(13)
  React.useEffect(() => {
    const timer = setTimeout(() => set(66), 500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <View style={{ width: "60%", alignSelf: "center" }}>
      <V.Progress value={amount} />
    </View>
  )
}
function SwitchDemo() {
  const [checked, toggle] = useState(false)
  return (
    <DemoRow>
      <V.Field orientation="horizontal" style={{ gap: 8 }}>
        <V.Switch checked={checked} onCheckedChange={toggle} />
        <V.Label>Airplane Mode</V.Label>
      </V.Field>
    </DemoRow>
  )
}

function ToggleDemo() {
  const [checked, toggle] = useState(false)
  return (
    <DemoRow>
      <V.Toggle
        aria-label="Toggle bookmark"
        size="sm"
        variant="outline"
        pressed={checked}
        onPressedChange={toggle}
      >
        <DemoIcon name={checked ? "BookmarkFill" : "Bookmark"} />
        <V.Text type="label" accessible={false}>
          Bookmark
        </V.Text>
      </V.Toggle>
    </DemoRow>
  )
}

function ToggleGroupDemo() {
  return <FormatGroup variant="outline" />
}

function RadioGroupDemo() {
  return (
    <View style={{ alignSelf: "center" }}>
      <V.RadioGroup aria-label="Density" defaultValue="Comfortable">
        {["Default", "Comfortable", "Compact"].map((label) => (
          <V.Field key={label} orientation="horizontal">
            <V.RadioGroupItem value={label} />
            <V.Label>{label}</V.Label>
          </V.Field>
        ))}
      </V.RadioGroup>
    </View>
  )
}

function ComboboxDemo() {
  return (
    <V.Combobox testID="demo-combobox">
      <V.ComboboxInput
        aria-label="Framework"
        placeholder="Select a framework"
      />
      <V.ComboboxContent>
        <V.ComboboxEmpty>No items found.</V.ComboboxEmpty>
        <V.ComboboxList>
          {["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"].map(
            (framework) => (
              <V.ComboboxItem key={framework} value={framework}>
                {framework}
              </V.ComboboxItem>
            )
          )}
        </V.ComboboxList>
      </V.ComboboxContent>
    </V.Combobox>
  )
}

function SliderDemo() {
  const [amount, adjust] = useState(75)
  return (
    <DemoFrame width={320}>
      <V.Slider aria-label="Value" value={amount} onValueChange={adjust} />
    </DemoFrame>
  )
}

function CalendarDemo() {
  const p = V.usePalette(),
    [value, set] = useState<string | null>(() => {
      const now = new Date()
      return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-")
    })
  return (
    <DemoFrame width={277}>
      <View
        style={{
          borderWidth: 1,
          borderRadius: radii.lg,
          borderColor: p.border,
          padding: 12,
        }}
      >
        <V.Calendar
          daySize={36}
          captionLayout="dropdown"
          value={value}
          onValueChange={set}
        />
      </View>
    </DemoFrame>
  )
}

function DatePickerDemo() {
  const [value, set] = useState<string | null>(null)
  return (
    <DemoFrame width={212}>
      <V.DatePicker
        aria-label="Release date"
        testID="demo-date-picker"
        deselectable
        value={value}
        onValueChange={set}
      />
    </DemoFrame>
  )
}

const shipping = [
  [
    "shipping",
    "What are your shipping options?",
    "We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.",
  ],
  [
    "returns",
    "What is your return policy?",
    "Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.",
  ],
  [
    "support",
    "How can I contact customer support?",
    "Reach us via email, live chat, or phone. We respond within 24 hours during business days.",
  ],
]
function AccordionDemo() {
  return (
    <V.Accordion defaultValue={["shipping"]}>
      {shipping.map(([id, title, copy]) => (
        <V.AccordionItem key={id} value={id}>
          <V.AccordionTrigger>{title}</V.AccordionTrigger>
          <V.AccordionContent>
            <V.Text type="body-sm" style={{ lineHeight: 20 }}>
              {copy}
            </V.Text>
          </V.AccordionContent>
        </V.AccordionItem>
      ))}
    </V.Accordion>
  )
}

function ButtonDemo() {
  const [count, set] = useState(0)
  return (
    <DemoRow>
      <V.Button
        variant="outline"
        accessibilityValue={{ text: String(count) }}
        onClick={() => set(count + 1)}
      >
        Button
      </V.Button>
      <V.Button
        variant="outline"
        size="icon"
        aria-label="Submit"
        onClick={() => set(count + 1)}
      >
        <V.Icon name="arrow-up" />
      </V.Button>
    </DemoRow>
  )
}
function KbdDemo() {
  return (
    <View style={{ gap: 16 }}>
      <DemoRow gap={4}>
        {["⌘", "⇧", "⌥", "⌃"].map((k) => (
          <V.Kbd key={k}>{k}</V.Kbd>
        ))}
      </DemoRow>
      <DemoRow gap={4}>
        <V.Kbd>Ctrl</V.Kbd>
        <V.Text>+</V.Text>
        <V.Kbd>B</V.Kbd>
      </DemoRow>
    </View>
  )
}

function SeparatorDemo() {
  return (
    <DemoFrame width={384} gap={16}>
      <View style={{ gap: 6 }}>
        <V.Text type="label" style={{ lineHeight: 14 }}>
          shadcn/ui
        </V.Text>
        <Hint>The Foundation for your Design System</Hint>
      </View>
      <V.Separator />
      <V.Text type="body-sm" style={{ lineHeight: 20 }}>
        A set of beautifully designed components that you can customize, extend,
        and build on.
      </V.Text>
    </DemoFrame>
  )
}

type PreviewProps = {
  open: (page: Page) => void
  language?: "ar" | "en" | "he"
}

export const componentDemos: Record<
  string,
  React.ComponentType<PreviewProps>
> = {
  accordion: AccordionDemo,
  alert: AlertPreview,
  "alert-dialog": AlertDialogDemo,
  "aspect-ratio": AspectPreview,
  attachment: Attachments,
  avatar: AvatarPreview,
  badge: BadgePreview,
  breadcrumb: BreadcrumbDemo,
  bubble: Bubbles,
  button: ButtonDemo,
  "button-group": ButtonGroupDemo,
  calendar: CalendarDemo,
  card: CardPreview,
  carousel: CarouselDemo,
  chart: ChartPreview,
  checkbox: CheckboxDemo,
  "code-block": CodeSample,
  collapsible: Order,
  combobox: ComboboxDemo,
  command: CommandPreview,
  "context-menu": ContextMenuDemo,
  "data-table": DataTablePreview,
  "date-picker": DatePickerDemo,
  dialog: DialogDemo,
  direction: DirectionPreview,
  drawer: DrawerDemo,
  "dropdown-menu": DropdownMenuDemo,
  empty: EmptyPreview,
  field: PaymentFields,
  form: ProfileForm,
  "hover-card": HoverCardDemo,
  input: InputDemo,
  "input-group": InputGroupDemo,
  "input-otp": InputOtpDemo,
  item: ItemPreview,
  kbd: KbdDemo,
  label: LabelDemo,
  marker: Markers,
  menubar: MenubarDemo,
  message: Messages,
  "message-scroller": MessageScrollerDemo,
  "navigation-menu": NavigationMenuDemo,
  pagination: PaginationDemo,
  popover: PopoverDemo,
  progress: ProgressDemo,
  questionnaire: QuestionnairePreview,
  "radio-group": RadioGroupDemo,
  resizable: Panels,
  "scroll-area": Tags,
  select: SelectDemo,
  separator: SeparatorDemo,
  sheet: SheetDemo,
  sidebar: SidebarSample,
  skeleton: SkeletonPreview,
  sonner: SonnerDemo,
  slider: SliderDemo,
  spinner: SpinnerPreview,
  switch: SwitchDemo,
  table: TablePreview,
  tabs: ProjectTabs,
  textarea: TextareaDemo,
  toast: ToastDemo,
  toggle: ToggleDemo,
  "toggle-group": ToggleGroupDemo,
  tooltip: TooltipDemo,
  trace: TraceSteps,
  typography: TypographyPreview,
}
