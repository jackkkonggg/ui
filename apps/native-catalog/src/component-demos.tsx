import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { ChartPreview } from "./demos/chart"
import { ChatComponents } from "./demos/conversation"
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
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./demos/layout"
import { NavPreview } from "./demos/navigation"
import { CommandPreview, OverlayPreview } from "./demos/overlays"
import { TypographyPreview } from "./demos/typography"

const option = (label: string) => ({ label, value: label })
function FieldDemo({ slug }: { slug: string }) {
  const [value, set] = useState(slug === "input-otp" ? "123456" : ""),
    [checked, toggle] = useState(false)
  switch (slug) {
    case "input":
      return (
        <View style={{ gap: 8 }}>
          <V.Input
            label="API Key"
            secureTextEntry
            placeholder="sk-..."
            value={value}
            onChangeText={set}
          />
          <Hint>Your API key is encrypted and stored securely.</Hint>
        </View>
      )
    case "label":
      return (
        <DemoRow>
          <V.Checkbox
            label="Accept terms and conditions"
            checked={checked}
            onCheckedChange={toggle}
          />
        </DemoRow>
      )
    case "field":
      return <PaymentFields />
    case "textarea":
      return (
        <V.Textarea
          hideLabel
          label="Message"
          placeholder="Type your message here."
          value={value}
          onChangeText={set}
        />
      )
    case "input-group":
      return (
        <DemoFrame width={320}>
          <V.InputGroup
            hideLabel
            label="Search"
            placeholder="Search..."
            value={value}
            onChangeText={set}
            start={<DemoIcon name="MagnifyingGlass" muted />}
            end={<Hint>12 results</Hint>}
          />
        </DemoFrame>
      )
    case "input-otp":
      return (
        <DemoRow>
          <V.InputOTP
            hideLabel
            label="Verification code"
            value={value}
            onValueChange={set}
          />
        </DemoRow>
      )
    default:
      return <ProfileForm />
  }
}
function CheckboxDemo() {
  const p = V.usePalette(),
    [terms, setTerms] = useState(false),
    [confirmed, setConfirmed] = useState(true),
    [notifications, setNotifications] = useState(false)
  return (
    <View
      style={{ gap: 28, width: "100%", maxWidth: 384, alignSelf: "center" }}
    >
      <V.Checkbox
        label="Accept terms and conditions"
        checked={terms}
        onCheckedChange={setTerms}
      />
      <V.Checkbox
        label="Accept terms and conditions"
        description="By clicking this checkbox, you agree to the terms."
        checked={confirmed}
        onCheckedChange={setConfirmed}
      />
      <V.Checkbox
        label="Enable notifications"
        disabled
        checked={false}
        onCheckedChange={() => {}}
      />
      <V.Checkbox
        label="Enable notifications"
        description="You can enable or disable notifications at any time."
        checked={notifications}
        onCheckedChange={setNotifications}
        style={{
          width: "100%",
          borderRadius: radii.lg,
          padding: 12,
          borderColor: notifications ? p.primary : p.border,
        }}
      />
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
  const [page, set] = useState("overview"),
    tab = tabPages.find((x) => x.value === page)!
  return (
    <DemoFrame width={400}>
      <V.Tabs
        label="Project"
        options={tabPages}
        value={page}
        onValueChange={set}
      >
        <V.Card style={{ padding: 16, gap: 16 }}>
          <View style={{ gap: 4 }}>
            <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
              {tab.label}
            </V.Text>
            <Hint>{tab.description}</Hint>
          </View>
          <Hint>{tab.summary}</Hint>
        </V.Card>
      </V.Tabs>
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
    <View style={{ width: "100%", maxWidth: 335, alignSelf: "center" }}>
      <V.Progress value={amount} />
    </View>
  )
}
function ChoiceDemo({ slug }: { slug: string }) {
  const [value, set] = useState(slug === "radio-group" ? "Comfortable" : ""),
    [checked, toggle] = useState(false),
    [styles, choose] = useState<string[]>([]),
    [amount, adjust] = useState(75)
  switch (slug) {
    case "checkbox":
      return <CheckboxDemo />
    case "switch":
      return (
        <DemoRow>
          <V.Switch
            label="Airplane Mode"
            checked={checked}
            onCheckedChange={toggle}
          />
        </DemoRow>
      )
    case "toggle":
      return (
        <DemoRow>
          <V.Toggle
            label="Toggle bookmark"
            checked={checked}
            onCheckedChange={toggle}
          >
            <DemoIcon name="Bookmark" color={checked ? "#3b82f6" : undefined} />
            <V.Text type="label" accessible={false}>
              Bookmark
            </V.Text>
          </V.Toggle>
        </DemoRow>
      )
    case "toggle-group":
      return (
        <DemoRow gap={0}>
          {(["TextB", "TextItalic", "TextUnderline"] as const).map(
            (name, i) => (
              <V.Toggle
                key={name}
                label={"Toggle " + ["bold", "italic", "underline"][i]}
                checked={styles.includes(name)}
                onCheckedChange={(yes) =>
                  choose((prev) =>
                    yes ? [...prev, name] : prev.filter((t) => t !== name)
                  )
                }
              >
                <DemoIcon name={name} />
              </V.Toggle>
            )
          )}
        </DemoRow>
      )
    case "radio-group":
      return (
        <View style={{ alignSelf: "center" }}>
          <V.RadioGroup
            hideLabel
            label="Density"
            options={["Default", "Comfortable", "Compact"].map(option)}
            value={value}
            onValueChange={set}
          />
        </View>
      )
    case "combobox":
      return (
        <DemoFrame width={256}>
          <V.Combobox
            label="Framework"
            hideLabel
            placeholder="Select a framework"
            testID="demo-combobox"
            options={["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"].map(
              option
            )}
            value={value}
            onValueChange={set}
          />
        </DemoFrame>
      )
    case "slider":
      return (
        <DemoFrame width={335}>
          <V.Slider
            hideLabel
            label="Value"
            value={amount}
            onValueChange={adjust}
          />
        </DemoFrame>
      )
    case "progress":
      return <ProgressDemo />
    default:
      return <QuestionnairePreview />
  }
}
function DateDemo({ picker = false }: { picker?: boolean }) {
  const p = V.usePalette(),
    [value, set] = useState<string | undefined>(() => {
      if (picker) return
      const now = new Date()
      return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-")
    })
  if (picker)
    return (
      <DemoFrame width={212}>
        <V.DatePicker
          hideLabel
          label="Release date"
          testID="demo-date-picker"
          value={value}
          onValueChange={set}
        />
      </DemoFrame>
    )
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
          captionLayout="dropdown"
          value={value}
          onValueChange={set}
        />
      </View>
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
function NavDemo({ slug }: { slug: string }) {
  if (slug === "accordion")
    return (
      <DemoFrame width={512}>
        <V.Accordion
          defaultValue={["shipping"]}
          items={shipping.map(([id, title, copy]) => ({
            id,
            title,
            content: (
              <V.Text type="body-sm" style={{ lineHeight: 20 }}>
                {copy}
              </V.Text>
            ),
          }))}
        />
      </DemoFrame>
    )
  if (slug === "tabs") return <ProjectTabs />
  return <NavPreview slug={slug} />
}
function OverlayDemo({ slug }: { slug: string }) {
  return slug === "command" ? (
    <CommandPreview />
  ) : (
    <OverlayPreview slug={slug} />
  )
}
function ButtonDemo() {
  const [count, set] = useState(0)
  return (
    <DemoRow>
      <V.Button
        variant="outline"
        accessibilityValue={{ text: String(count) }}
        onPress={() => set(count + 1)}
      >
        Button
      </V.Button>
      <V.Button
        variant="outline"
        size="icon"
        icon="arrow-up"
        accessibilityLabel="Submit"
        onPress={() => set(count + 1)}
      />
    </DemoRow>
  )
}
export function ButtonExamples() {
  const [count, set] = useState(0)
  return (
    <View style={{ gap: 12 }}>
      <DemoRow>
        {(
          [
            "default",
            "secondary",
            "outline",
            "ghost",
            "destructive",
            "link",
          ] as const
        ).map((v) => (
          <V.Button key={v} variant={v} onPress={() => set(count + 1)}>
            {v[0].toUpperCase() + v.slice(1)}
          </V.Button>
        ))}
      </DemoRow>
      <DemoRow>
        {(["xs", "sm", "default", "lg"] as const).map((size, i) => (
          <V.Button
            key={size}
            size={size}
            variant="outline"
            onPress={() => set(count + 1)}
          >
            {["Extra small", "Small", "Default", "Large"][i]}
          </V.Button>
        ))}
        <V.Button variant="outline" disabled>
          Disabled
        </V.Button>
      </DemoRow>
      {count > 0 && <Hint>{count} actions</Hint>}
    </View>
  )
}
function ContentDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "alert":
      return <AlertPreview />
    case "aspect-ratio":
      return <AspectPreview />
    case "avatar":
      return <AvatarPreview />
    case "badge":
      return <BadgePreview />
    case "button":
      return <ButtonDemo />
    case "card":
      return <CardPreview />
    case "empty":
      return <EmptyPreview />
    case "item":
      return <ItemPreview />
    case "kbd":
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
    case "separator":
      return (
        <DemoFrame width={384} gap={16}>
          <View style={{ gap: 6 }}>
            <V.Text type="label">shadcn/ui</V.Text>
            <Hint>The Foundation for your Design System</Hint>
          </View>
          <V.Separator />
          <V.Text type="body-sm">
            A set of beautifully designed components that you can customize,
            extend, and build on.
          </V.Text>
        </DemoFrame>
      )
    case "skeleton":
      return <SkeletonPreview />
    case "spinner":
      return <SpinnerPreview />
    case "direction":
      return <DirectionPreview />
    case "table":
      return <TablePreview />
    case "data-table":
      return <DataTablePreview />
    case "chart":
      return <ChartPreview />
    default:
      return <ChatComponents slug={slug} />
  }
}
export const componentDemos: Record<string, () => React.ReactNode> = {}
for (const [render, slugs] of [
  [FieldDemo, "input label field textarea input-group input-otp form"],
  [
    ChoiceDemo,
    "checkbox switch toggle toggle-group radio-group combobox slider progress questionnaire",
  ],
  [
    OverlayDemo,
    "dialog drawer sheet popover alert-dialog dropdown-menu command context-menu menubar hover-card tooltip toast sonner",
  ],
  [
    NavDemo,
    "accordion collapsible tabs navigation-menu sidebar pagination breadcrumb carousel resizable scroll-area button-group",
  ],
  [
    ContentDemo,
    "alert aspect-ratio avatar badge button card code-block empty item kbd separator skeleton spinner direction table data-table chart attachment bubble marker message message-scroller trace",
  ],
] as const)
  for (const slug of slugs.split(" ")) {
    const Demo = render
    componentDemos[slug] = () => <Demo slug={slug} />
  }
componentDemos.typography = TypographyPreview
componentDemos.calendar = () => <DateDemo />
componentDemos["date-picker"] = () => <DateDemo picker />
