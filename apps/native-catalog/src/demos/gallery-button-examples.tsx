import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { DemoFrame, DemoIcon, Hint } from "./layout"

const row = { flexDirection: "row" as const, alignItems: "center" as const }
function VerticalGroup() {
  return (
    <V.ButtonGroup orientation="vertical">
      <V.Button aria-label="Increase" size="icon" variant="outline">
        <V.Icon name="plus" />
      </V.Button>
      <V.Button aria-label="Decrease" size="icon" variant="outline">
        <V.Icon name="minus" />
      </V.Button>
    </V.ButtonGroup>
  )
}
function GroupSizes() {
  return (
    <View style={{ gap: 32 }}>
      {(["sm", "default", "lg"] as const).map((size, i) => (
        <V.ButtonGroup key={size}>
          {[["Small", "Default", "Large"][i], "Button", "Group"].map(
            (label) => (
              <V.Button key={label} size={size} variant="outline">
                {label}
              </V.Button>
            )
          )}
          <V.Button
            size={
              size === "default"
                ? "icon"
                : size === "sm"
                  ? "icon-sm"
                  : "icon-lg"
            }
            variant="outline"
            aria-label="Add"
          >
            <V.Icon name="plus" />
          </V.Button>
        </V.ButtonGroup>
      ))}
    </View>
  )
}
function GroupSplit({ clipboard = false }: { clipboard?: boolean }) {
  const size = clipboard ? "sm" : "default"
  return (
    <V.ButtonGroup>
      <V.Button size={size}>{clipboard ? "Copy" : "Button"}</V.Button>
      <V.Separator orientation="vertical" />
      {clipboard ? (
        <V.Button size={size}>Paste</V.Button>
      ) : (
        <V.Button size="icon" aria-label="Add">
          <V.Icon name="plus" />
        </V.Button>
      )}
    </V.ButtonGroup>
  )
}
function GroupSearch() {
  return (
    <DemoFrame width={230}>
      <V.ButtonGroup>
        <View style={{ flex: 1, minWidth: 0 }}>
          <V.Input aria-label="Search" placeholder="Search..." />
        </View>
        <V.Button
          aria-label="Search"
          variant="outline"
          size="icon"
          style={{ paddingHorizontal: 14 }}
        >
          <V.Icon name="magnifying-glass" />
        </V.Button>
      </V.ButtonGroup>
    </DemoFrame>
  )
}
function MessageGroup({ rounded = false }: { rounded?: boolean }) {
  const [voice, setVoice] = useState(false),
    [hint, showHint] = useState(false),
    anchor = useRef<View>(null)
  return (
    <DemoFrame width={248}>
      <View style={{ ...row, gap: 8 }}>
        <V.Button
          variant="outline"
          aria-label="Add attachment"
          size="icon"
          style={{ borderRadius: rounded ? 24 : radii.md }}
        >
          <V.Icon name="plus" />
        </V.Button>
        <View style={{ flex: 1, minWidth: 0 }}>
          <V.InputGroup
            style={rounded ? { borderRadius: 24, paddingRight: 6 } : undefined}
          >
            <V.InputGroupInput
              aria-label="Message"
              disabled={voice}
              placeholder={
                voice ? "Record and send audio..." : "Send a message..."
              }
            />
            <V.InputGroupAddon align="inline-end">
              {
                <V.Action
                  ref={anchor}
                  accessibilityLabel="Voice Mode"
                  accessibilityState={{ selected: voice }}
                  onHoverIn={() => showHint(true)}
                  onHoverOut={() => showHint(false)}
                  onFocus={() => showHint(true)}
                  onBlur={() => showHint(false)}
                  onPress={() => {
                    if (rounded) setVoice(!voice)
                    else showHint(!hint)
                  }}
                  style={{
                    minHeight: 24,
                    width: 24,
                    paddingVertical: 0,
                    paddingHorizontal: 0,
                    justifyContent: "center",
                    borderRadius: rounded ? 16 : 4,
                    ...(voice ? { backgroundColor: "#9a3412" } : {}),
                  }}
                >
                  <DemoIcon
                    name="Microphone"
                    size={16}
                    color={voice ? "#ffedd5" : undefined}
                  />
                </V.Action>
              }
            </V.InputGroupAddon>
          </V.InputGroup>
        </View>
        {hint && (
          <V.Overlay
            returnFocus={anchor}
            modal={false}
            align="center"
            side="top"
            anchor={anchor}
            preferredWidth={100}
            onDismiss={() => showHint(false)}
          >
            <View style={{ padding: 6, alignItems: "center" }}>
              <V.Text type="caption">Voice Mode</V.Text>
            </View>
          </V.Overlay>
        )}
      </View>
    </DemoFrame>
  )
}
const conversationActions = [
  ["Mute Conversation", "SpeakerSlash"],
  ["Mark as Read", "Check"],
  ["Report Conversation", "Warning"],
  ["Block User", "UserMinus"],
  ["Share Conversation", "ShareNetwork"],
  ["Copy Conversation", "Copy"],
  ["Delete Conversation", "Trash"],
]
function GroupDropdown() {
  const p = V.usePalette()
  return (
    <V.SplitButton
      trigger={
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            aria-label="Conversation options"
            style={{ paddingHorizontal: 9 }}
          >
            <Glyph name="CaretDown" size={16} />
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent align="end" width={192}>
            {conversationActions.map(([label, name], i) => (
              <React.Fragment key={label}>
                {i === 6 && <V.DropdownMenuSeparator />}
                <V.DropdownMenuItem
                  variant={i === 6 ? "destructive" : "default"}
                >
                  <Glyph
                    name={name}
                    size={16}
                    color={i === 6 ? p.destructive : undefined}
                  />
                  {label}
                </V.DropdownMenuItem>
              </React.Fragment>
            ))}
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      }
    >
      <V.Button variant="outline">Follow</V.Button>
    </V.SplitButton>
  )
}
const currencies = [
  { label: "$  US Dollar", value: "$" },
  { label: "€  Euro", value: "€" },
  { label: "£  British Pound", value: "£" },
]
function CurrencyGroup() {
  const [currency, setCurrency] = useState("$")
  return (
    <DemoFrame width={280}>
      <View style={{ ...row, gap: 8 }}>
        <V.ButtonGroup style={{ flex: 1 }}>
          <View style={{ width: 60 }}>
            <V.Select value={currency} onValueChange={setCurrency}>
              <V.SelectTrigger
                aria-label="Currency"
                style={{
                  borderTopEndRadius: 0,
                  borderBottomEndRadius: 0,
                  paddingHorizontal: 10,
                }}
              >
                <V.SelectValue />
              </V.SelectTrigger>
              <V.SelectContent width={162}>
                {currencies.map((option) => (
                  <V.SelectItem
                    key={option.value}
                    value={option.value}
                    label={option.value}
                  >
                    {option.label}
                  </V.SelectItem>
                ))}
              </V.SelectContent>
            </V.Select>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <V.Input
              aria-label="Amount"
              placeholder="10.00"
              keyboardType="decimal-pad"
            />
          </View>
        </V.ButtonGroup>
        <V.Action
          framed
          accessibilityLabel="Send"
          style={{
            width: 40,
            minHeight: 40,
            paddingHorizontal: 0,
            justifyContent: "center",
          }}
        >
          <Glyph name="ArrowRight" />
        </V.Action>
      </View>
    </DemoFrame>
  )
}
function CopilotGroup() {
  const [open, setOpen] = useState(false),
    anchor = useRef<View>(null)
  return (
    <>
      <V.SplitButton
        trigger={
          <V.Button
            ref={anchor}
            accessibilityState={{ expanded: open }}
            aria-label="Open Popover"
            variant="outline"
            size="icon"
            onClick={() => setOpen(!open)}
          >
            <V.Icon name="caret-down" />
          </V.Button>
        }
      >
        <V.Button variant="outline">
          <Glyph name="Robot" />
          Copilot
        </V.Button>
      </V.SplitButton>
      {open && (
        <V.Overlay
          anchor={anchor}
          returnFocus={anchor}
          placement="popover"
          align="end"
          preferredWidth={320}
          onDismiss={() => setOpen(false)}
        >
          <View style={{ padding: 16, gap: 16 }}>
            <View style={{ gap: 4 }}>
              <V.Text type="label-strong">Start a new task with Copilot</V.Text>
              <Hint>Describe your task in natural language.</Hint>
            </View>
            <View style={{ gap: 8 }}>
              <V.Textarea
                aria-label="Task Description"
                placeholder="I need to..."
              />
              <Hint>Copilot will open a pull request for review.</Hint>
            </View>
          </View>
        </V.Overlay>
      )}
    </>
  )
}
export const galleryButtonExamples = {
  "button-group-orientation": VerticalGroup,
  "button-group-size": GroupSizes,
  "button-group-separator": () => <GroupSplit clipboard />,
  "button-group-split": () => <GroupSplit />,
  "button-group-nested": () => <MessageGroup />,
  "button-group-input": GroupSearch,
  "button-group-input-group": () => <MessageGroup rounded />,
  "button-group-dropdown": GroupDropdown,
  "button-group-select": CurrencyGroup,
  "button-group-popover": CopilotGroup,
}
