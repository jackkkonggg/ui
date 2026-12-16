import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Platform, View } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

function Dimensions() {
  return (
    <>
      {[
        ["Width", "100%"],
        ["Max. width", "300px"],
        ["Height", "25px"],
        ["Max. height", "none"],
      ].map(([label, initial], i) => (
        <View
          style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
          key={label}
        >
          <V.Text type="label" style={{ width: 86 }}>
            {label}
          </V.Text>
          <View style={{ flex: 1 }}>
            <V.Input
              aria-label={label}
              autoFocus={i === 0}
              defaultValue={initial}
            />
          </View>
        </View>
      ))}
    </>
  )
}
function Profile({ close, sheet }: { close: () => void; sheet: boolean }) {
  return (
    <>
      <View style={{ gap: sheet ? 24 : 16 }}>
        <V.Field>
          <V.FieldLabel>Name</V.FieldLabel>
          <V.Input autoFocus defaultValue="Pedro Duarte" />
        </V.Field>
        <V.Field>
          <V.FieldLabel>Username</V.FieldLabel>
          <V.Input defaultValue="@peduarte" />
        </V.Field>
      </View>
      <View
        style={
          sheet
            ? { marginTop: "auto", gap: 8 }
            : { flexDirection: "row", justifyContent: "flex-end", gap: 8 }
        }
      >
        {!sheet && (
          <V.Button variant="outline" onClick={close}>
            Cancel
          </V.Button>
        )}
        <V.Button
          variant="default"
          style={sheet ? { alignSelf: "stretch" } : undefined}
          onClick={close}
        >
          Save changes
        </V.Button>
        {sheet && (
          <V.Button
            variant="outline"
            style={{ alignSelf: "stretch" }}
            onClick={close}
          >
            Close
          </V.Button>
        )}
      </View>
    </>
  )
}
const deliveries = [
  ["Standard delivery", "25–35 min · Driver assigned now"],
  ["5:00 PM – 5:15 PM", "Prep starts at 4:45 PM"],
  ["5:30 PM – 5:45 PM", "Good if you're heading home"],
  ["6:00 PM – 6:15 PM", "Most popular · High demand"],
  ["6:30 PM – 6:45 PM", "Last slot before kitchen closes"],
]
function Delivery({
  choose,
  selected,
  close,
  confirm,
}: {
  choose: (s: string) => void
  selected: string
  close: () => void
  confirm: () => void
}) {
  const p = V.usePalette()
  return (
    <View style={{ padding: 16, gap: 16, flexGrow: 1, flexShrink: 1 }}>
      <View style={{ gap: 6 }}>
        <V.Text
          type="heading"
          accessibilityRole="header"
          style={{ fontSize: 16, lineHeight: 22, fontWeight: "600" }}
        >
          Pick a delivery time
        </V.Text>
        <V.Text
          type="body-sm"
          style={{ lineHeight: 20, color: p["muted-foreground"] }}
        >
          We&apos;ll prepare your order as soon as possible.
        </V.Text>
      </View>
      <V.ScrollFadeView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 8 }}
      >
        {deliveries.map(([label, description], i) => (
          <V.Action
            key={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === label }}
            framed
            active={label === selected}
            onPress={() => choose(label)}
          >
            <View style={{ gap: 4, paddingVertical: 4, flex: 1 }}>
              <DemoRow style={{ justifyContent: "flex-start" }}>
                <V.Text type="label">{label}</V.Text>
                {i === 0 && <V.Badge>Fastest</V.Badge>}
              </DemoRow>
              <Hint>{description}</Hint>
            </View>
            <V.RadioIndicator checked={selected === label} />
          </V.Action>
        ))}
      </V.ScrollFadeView>
      <View style={{ marginTop: "auto", gap: 8 }}>
        <V.Button
          variant="default"
          style={{ alignSelf: "stretch" }}
          onClick={() => {
            confirm()
            close()
          }}
        >
          Confirm Delivery Time
        </V.Button>
        <V.Button
          variant="outline"
          style={{ alignSelf: "stretch" }}
          onClick={close}
        >
          Cancel
        </V.Button>
      </View>
    </View>
  )
}
type ActionSpec = string | [string, string]
const menu = (specs: ActionSpec[], group?: string): V.MenuAction[] =>
  specs.map((spec) => {
    const [label, shortcut] = typeof spec === "string" ? [spec] : spec
    return { label, value: label, shortcut, group }
  })
const sub = (label: string, names: string[], group?: string): V.MenuAction => ({
  label,
  value: label,
  group,
  children: menu(names),
})
const account = [
  ...menu([
    ["Profile", "⇧⌘P"],
    ["Billing", "⌘B"],
    ["Settings", "⌘S"],
  ]),
  ...menu(["Team"], "#team"),
  sub("Invite users", ["Email", "Message", "More..."], "#team"),
  ...menu([["New Team", "⌘+T"]], "#team"),
  ...menu(["GitHub", "Support"], "#help"),
  { label: "API", value: "API", group: "#help", disabled: true },
  ...menu([["Log out", "⇧⌘Q"]], "#logout"),
]
const commandGroups = [
  ["Calendar", "Calendar", "Suggestions", ""],
  ["Search Emoji", "Smiley", "Suggestions", ""],
  ["Calculator", "Calculator", "Suggestions", ""],
  ["Profile", "User", "Settings", "⌘P"],
  ["Billing", "CreditCard", "Settings", "⌘B"],
  ["Settings", "Gear", "Settings", "⌘S"],
] as const
export function CommandPreview() {
  return (
    <DemoFrame width={384}>
      <V.Command
        inline
        label="Search commands"
        placeholder="Type a command or search..."
        actions={commandGroups.map(([label, icon, group, shortcut]) => ({
          value: label,
          label,
          group,
          shortcut,
          icon: <DemoIcon name={icon} muted />,
          disabled: label === "Calculator",
        }))}
      />
    </DemoFrame>
  )
}
function OverlayFrame({ children }: { children: React.ReactNode }) {
  return <View style={{ alignItems: "center", gap: 8 }}>{children}</View>
}

function useMenuCheck() {
  const [flags, change] = useState<string[]>(["Full URLs", "Show Bookmarks"])
  return (label: string, group: string) => ({
    label,
    value: label,
    group,
    checked: flags.includes(label),
    checkRole: "checkbox" as const,
    onSelect: () =>
      change(
        flags.includes(label)
          ? flags.filter((f) => f !== label)
          : [...flags, label]
      ),
  })
}

export function DropdownMenuDemo() {
  return (
    <OverlayFrame>
      <V.DropdownMenu
        menuWidth={160}
        label="Open"
        heading="My Account"
        actions={account}
      />
    </OverlayFrame>
  )
}

export function ContextMenuDemo() {
  const check = useMenuCheck()
  const [person, set] = useState("Pedro Duarte")
  return (
    <OverlayFrame>
      <V.ContextMenu
        label={Platform.OS === "macos" ? "Right click here" : "Long press here"}
        actions={[
          ...menu([["Back", "⌘["]]),
          {
            label: "Forward",
            value: "Forward",
            shortcut: "⌘]",
            disabled: true,
          },
          ...menu([["Reload", "⌘R"]]),
          sub("More Tools", [
            "Save Page...",
            "Create Shortcut...",
            "Name Window...",
            "Developer Tools",
            "Delete",
          ]),
          check("Show Bookmarks", "#display"),
          check("Show Full URLs", "#display"),
          ...["Pedro Duarte", "Colm Tuite"].map((label) => ({
            label,
            value: label,
            group: "People",
            checked: person === label,
            checkRole: "radio" as const,
            onSelect: () => set(label),
          })),
        ]}
      />
    </OverlayFrame>
  )
}

export function MenubarDemo() {
  const check = useMenuCheck()
  const [profile, pick] = useState("Benoit")
  return (
    <OverlayFrame>
      <V.Menubar
        menus={[
          {
            label: "File",
            actions: [
              ...menu([
                ["New Tab", "⌘T"],
                ["New Window", "⌘N"],
              ]),
              {
                label: "New Incognito Window",
                value: "private",
                disabled: true,
              },
              sub("Share", ["Email link", "Messages", "Notes"], "#share"),
              ...menu([["Print...", "⌘P"]], "#print"),
            ],
          },
          {
            label: "Edit",
            actions: [
              ...menu([
                ["Undo", "⌘Z"],
                ["Redo", "⇧⌘Z"],
              ]),
              sub(
                "Find",
                ["Search the web", "Find...", "Find Next", "Find Previous"],
                "#find"
              ),
              ...menu(["Cut", "Copy", "Paste"], "#clipboard"),
            ],
          },
          {
            label: "View",
            actions: [
              check("Bookmarks Bar", "#display"),
              check("Full URLs", "#display"),
              ...menu([["Reload", "⌘R"]], "#reload"),
              {
                label: "Force Reload",
                value: "force",
                shortcut: "⇧⌘R",
                disabled: true,
                group: "#reload",
              },
              ...menu(["Toggle Fullscreen"], "#fullscreen"),
              ...menu(["Hide Sidebar"], "#sidebar"),
            ],
          },
          {
            label: "Profiles",
            actions: [
              ...["Andy", "Benoit", "Luis"].map((label) => ({
                label,
                value: label,
                checked: label === profile,
                checkRole: "radio" as const,
                onSelect: () => pick(label),
              })),
              ...menu(["Edit..."], "#edit"),
              ...menu(["Add Profile..."], "#add"),
            ],
          },
        ]}
      />
    </OverlayFrame>
  )
}

export function AlertDialogDemo() {
  return (
    <OverlayFrame>
      <V.AlertDialog
        trigger="Show Dialog"
        title="Are you absolutely sure?"
        description="This action cannot be undone. This will permanently delete your account from our servers."
        confirmLabel="Continue"
        onConfirm={() => {}}
      />
    </OverlayFrame>
  )
}

export function PopoverDemo() {
  return (
    <OverlayFrame>
      <V.Popover
        trigger="Open popover"
        title="Dimensions"
        description="Set the dimensions for the layer."
      >
        {() => <Dimensions />}
      </V.Popover>
    </OverlayFrame>
  )
}

export function TooltipDemo() {
  return (
    <OverlayFrame>
      <V.Tooltip label="Hover" hint="Add to library" />
    </OverlayFrame>
  )
}

export function HoverCardDemo() {
  return (
    <OverlayFrame>
      <V.HoverCard label="Hover Here">
        <V.Text type="label-strong">@nextjs</V.Text>
        <V.Text type="body-sm">
          The React Framework – created and maintained by @vercel.
        </V.Text>
        <Hint>Joined December 2021</Hint>
      </V.HoverCard>
    </OverlayFrame>
  )
}

function ProfileDialog({ kind }: { kind: "sheet" | "dialog" }) {
  return (
    <OverlayFrame>
      <V.Dialog
        trigger={kind === "sheet" ? "Open" : "Open Dialog"}
        title="Edit profile"
        description="Make changes to your profile here. Click save when you're done."
        preferredWidth={384}
        kind={kind}
      >
        {(close) => <Profile close={close} sheet={kind === "sheet"} />}
      </V.Dialog>
    </OverlayFrame>
  )
}

export function SheetDemo() {
  return <ProfileDialog kind="sheet" />
}

export function DialogDemo() {
  return <ProfileDialog kind="dialog" />
}

function useNotices(variant: "toast" | "sonner") {
  const [notices, setNotices] = useState<V.ToastMessage[]>([])
  const sequence = useRef(0)
  const dismiss = (id: string) =>
    setNotices((previous) => previous.filter((notice) => notice.id !== id))
  function toast(title: string, description: string, undo = false) {
    const id = String(++sequence.current)
    setNotices((previous) => [
      ...previous,
      {
        id,
        title,
        description,
        action: undo
          ? { label: "Undo", onPress: () => dismiss(id) }
          : undefined,
      },
    ])
  }
  const messages = notices.map((notice) => (
    <V.Toast
      key={notice.id}
      floating
      variant={variant}
      message={notice}
      onDismiss={() => dismiss(notice.id)}
    />
  ))
  return { toast, messages }
}

export function DrawerDemo() {
  const [delivery, choose] = useState(deliveries[0][0])
  const { toast, messages } = useNotices("toast")
  return (
    <OverlayFrame>
      <V.Drawer
        trigger="Open Drawer"
        triggerVariant="secondary"
        side={Platform.OS === "macos" ? "right" : "bottom"}
      >
        {(close) => (
          <Delivery
            choose={choose}
            selected={delivery}
            close={close}
            confirm={() => toast("Delivery time confirmed", delivery)}
          />
        )}
      </V.Drawer>
      {messages}
    </OverlayFrame>
  )
}

function EventNotice({ variant }: { variant: "toast" | "sonner" }) {
  const { toast, messages } = useNotices(variant)
  return (
    <OverlayFrame>
      <V.Button
        variant="outline"
        onClick={() =>
          toast(
            variant === "toast" ? "Event created" : "Event has been created",
            variant === "toast"
              ? "Sunday, December 3 at 9:00 AM"
              : "Sunday, December 03, 2023 at 9:00 AM",
            true
          )
        }
      >
        Show Toast
      </V.Button>
      {messages}
    </OverlayFrame>
  )
}

export function ToastDemo() {
  return <EventNotice variant="toast" />
}

export function SonnerDemo() {
  return <EventNotice variant="sonner" />
}
