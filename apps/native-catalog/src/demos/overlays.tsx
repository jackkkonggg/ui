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
      <V.Command>
        <V.CommandInput placeholder="Type a command or search..." />
        <V.CommandList>
          <V.CommandEmpty>No results found.</V.CommandEmpty>
          {(["Suggestions", "Settings"] as const).map((heading, index) => (
            <React.Fragment key={heading}>
              {index > 0 && <V.CommandSeparator />}
              <V.CommandGroup heading={heading}>
                {commandGroups
                  .filter(([, , group]) => group === heading)
                  .map(([label, icon, , shortcut]) => (
                    <V.CommandItem
                      key={label}
                      disabled={label === "Calculator"}
                    >
                      <DemoIcon name={icon} muted />
                      {label}
                      {shortcut && (
                        <V.CommandShortcut>{shortcut}</V.CommandShortcut>
                      )}
                    </V.CommandItem>
                  ))}
              </V.CommandGroup>
            </React.Fragment>
          ))}
        </V.CommandList>
      </V.Command>
    </DemoFrame>
  )
}
function OverlayFrame({ children }: { children: React.ReactNode }) {
  return <View style={{ alignItems: "center", gap: 8 }}>{children}</View>
}

function Item({ label, shortcut }: { label: string; shortcut?: string }) {
  return (
    <V.DropdownMenuItem>
      {label}
      {shortcut && <V.DropdownMenuShortcut>{shortcut}</V.DropdownMenuShortcut>}
    </V.DropdownMenuItem>
  )
}
function Sub({ label, items }: { label: string; items: string[] }) {
  return (
    <V.DropdownMenuSub>
      <V.DropdownMenuSubTrigger>{label}</V.DropdownMenuSubTrigger>
      <V.DropdownMenuSubContent>
        {items.map((item) => (
          <Item key={item} label={item} />
        ))}
      </V.DropdownMenuSubContent>
    </V.DropdownMenuSub>
  )
}
function useMenuChecks() {
  const [flags, change] = useState<string[]>(["Full URLs", "Show Bookmarks"])
  return (label: string) => (
    <V.DropdownMenuCheckboxItem
      key={label}
      checked={flags.includes(label)}
      onCheckedChange={(on) =>
        change(on ? [...flags, label] : flags.filter((f) => f !== label))
      }
    >
      {label}
    </V.DropdownMenuCheckboxItem>
  )
}

export function DropdownMenuDemo() {
  return (
    <OverlayFrame>
      <V.DropdownMenu>
        <V.DropdownMenuTrigger>Open</V.DropdownMenuTrigger>
        <V.DropdownMenuContent width={160}>
          <V.DropdownMenuLabel>My Account</V.DropdownMenuLabel>
          <V.DropdownMenuGroup>
            <Item label="Profile" shortcut="⇧⌘P" />
            <Item label="Billing" shortcut="⌘B" />
            <Item label="Settings" shortcut="⌘S" />
          </V.DropdownMenuGroup>
          <V.DropdownMenuSeparator />
          <V.DropdownMenuGroup>
            <Item label="Team" />
            <Sub label="Invite users" items={["Email", "Message", "More..."]} />
            <Item label="New Team" shortcut="⌘+T" />
          </V.DropdownMenuGroup>
          <V.DropdownMenuSeparator />
          <Item label="GitHub" />
          <Item label="Support" />
          <V.DropdownMenuItem disabled>API</V.DropdownMenuItem>
          <V.DropdownMenuSeparator />
          <Item label="Log out" shortcut="⇧⌘Q" />
        </V.DropdownMenuContent>
      </V.DropdownMenu>
    </OverlayFrame>
  )
}

export function ContextMenuDemo() {
  const check = useMenuChecks()
  const [person, set] = useState("Pedro Duarte")
  return (
    <OverlayFrame>
      <V.ContextMenu>
        <V.ContextMenuTrigger>
          {Platform.OS === "macos" ? "Right click here" : "Long press here"}
        </V.ContextMenuTrigger>
        <V.ContextMenuContent>
          <Item label="Back" shortcut="⌘[" />
          <V.ContextMenuItem disabled>
            Forward
            <V.ContextMenuShortcut>⌘]</V.ContextMenuShortcut>
          </V.ContextMenuItem>
          <Item label="Reload" shortcut="⌘R" />
          <Sub
            label="More Tools"
            items={[
              "Save Page...",
              "Create Shortcut...",
              "Name Window...",
              "Developer Tools",
              "Delete",
            ]}
          />
          <V.ContextMenuSeparator />
          {check("Show Bookmarks")}
          {check("Show Full URLs")}
          <V.ContextMenuSeparator />
          <V.ContextMenuLabel>People</V.ContextMenuLabel>
          <V.ContextMenuRadioGroup value={person} onValueChange={set}>
            {["Pedro Duarte", "Colm Tuite"].map((label) => (
              <V.ContextMenuRadioItem key={label} value={label}>
                {label}
              </V.ContextMenuRadioItem>
            ))}
          </V.ContextMenuRadioGroup>
        </V.ContextMenuContent>
      </V.ContextMenu>
    </OverlayFrame>
  )
}

export function MenubarDemo() {
  const check = useMenuChecks()
  const [profile, pick] = useState("Benoit")
  return (
    <OverlayFrame>
      <V.Menubar>
        <V.MenubarMenu>
          <V.MenubarTrigger>File</V.MenubarTrigger>
          <V.MenubarContent>
            <Item label="New Tab" shortcut="⌘T" />
            <Item label="New Window" shortcut="⌘N" />
            <V.MenubarItem disabled>New Incognito Window</V.MenubarItem>
            <V.MenubarSeparator />
            <Sub label="Share" items={["Email link", "Messages", "Notes"]} />
            <V.MenubarSeparator />
            <Item label="Print..." shortcut="⌘P" />
          </V.MenubarContent>
        </V.MenubarMenu>
        <V.MenubarMenu>
          <V.MenubarTrigger>Edit</V.MenubarTrigger>
          <V.MenubarContent>
            <Item label="Undo" shortcut="⌘Z" />
            <Item label="Redo" shortcut="⇧⌘Z" />
            <V.MenubarSeparator />
            <Sub
              label="Find"
              items={[
                "Search the web",
                "Find...",
                "Find Next",
                "Find Previous",
              ]}
            />
            <V.MenubarSeparator />
            <Item label="Cut" />
            <Item label="Copy" />
            <Item label="Paste" />
          </V.MenubarContent>
        </V.MenubarMenu>
        <V.MenubarMenu>
          <V.MenubarTrigger>View</V.MenubarTrigger>
          <V.MenubarContent>
            {check("Bookmarks Bar")}
            {check("Full URLs")}
            <V.MenubarSeparator />
            <Item label="Reload" shortcut="⌘R" />
            <V.MenubarItem disabled>
              Force Reload
              <V.MenubarShortcut>⇧⌘R</V.MenubarShortcut>
            </V.MenubarItem>
            <V.MenubarSeparator />
            <Item label="Toggle Fullscreen" />
            <V.MenubarSeparator />
            <Item label="Hide Sidebar" />
          </V.MenubarContent>
        </V.MenubarMenu>
        <V.MenubarMenu>
          <V.MenubarTrigger>Profiles</V.MenubarTrigger>
          <V.MenubarContent>
            <V.MenubarRadioGroup value={profile} onValueChange={pick}>
              {["Andy", "Benoit", "Luis"].map((label) => (
                <V.MenubarRadioItem key={label} value={label}>
                  {label}
                </V.MenubarRadioItem>
              ))}
            </V.MenubarRadioGroup>
            <V.MenubarSeparator />
            <Item label="Edit..." />
            <V.MenubarSeparator />
            <Item label="Add Profile..." />
          </V.MenubarContent>
        </V.MenubarMenu>
      </V.Menubar>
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
