import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { DemoFrame, DemoIcon, Hint } from "./layout"

const left = { borderTopRightRadius: 0, borderBottomRightRadius: 0 }
const right = {
  borderTopLeftRadius: 0,
  borderBottomLeftRadius: 0,
  marginLeft: -1,
}
const middle = { borderRadius: 0, marginLeft: -1 }
const row = { flexDirection: "row" as const, alignItems: "center" as const }
function VerticalGroup() {
  return (
    <V.ButtonGroup style={{ flexDirection: "column", gap: 0 }}>
      <V.Button
        accessibilityLabel="Increase"
        size="icon"
        variant="outline"
        icon="plus"
        style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
      />
      <V.Button
        accessibilityLabel="Decrease"
        size="icon"
        variant="outline"
        icon="minus"
        style={{
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          marginTop: -1,
        }}
      />
    </V.ButtonGroup>
  )
}
function GroupSizes() {
  return (
    <View style={{ gap: 32 }}>
      {(["sm", "default", "lg"] as const).map((size, i) => (
        <V.ButtonGroup key={size} style={{ ...row, gap: 0 }}>
          {[["Small", "Default", "Large"][i], "Button", "Group"].map(
            (label, j) => (
              <V.Button
                key={label}
                size={size}
                variant="outline"
                style={j === 0 ? left : middle}
              >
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
            accessibilityLabel="Add"
            icon="plus"
            style={right}
          />
        </V.ButtonGroup>
      ))}
    </View>
  )
}
function GroupSplit({ clipboard = false }: { clipboard?: boolean }) {
  const p = V.usePalette(),
    size = clipboard ? "sm" : "default"
  return (
    <V.ButtonGroup style={{ ...row, gap: 0 }}>
      <V.Button size={size} style={left}>
        {clipboard ? "Copy" : "Button"}
      </V.Button>
      <View
        style={{
          width: 1,
          height: clipboard ? 32 : 38,
          backgroundColor: p.border,
        }}
      />
      {clipboard ? (
        <V.Button size={size} style={right}>
          Paste
        </V.Button>
      ) : (
        <V.Button
          size="icon"
          icon="plus"
          accessibilityLabel="Add"
          style={right}
        />
      )}
    </V.ButtonGroup>
  )
}
function GroupSearch() {
  return (
    <DemoFrame width={230}>
      <View style={row}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <V.Input
            label="Search"
            hideLabel
            placeholder="Search..."
            style={left}
          />
        </View>
        <V.Action
          accessibilityLabel="Search"
          framed
          style={{ ...right, minHeight: 38, paddingHorizontal: 14 }}
        >
          <Glyph name="MagnifyingGlass" />
        </V.Action>
      </View>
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
          accessibilityLabel="Add attachment"
          size="icon"
          icon="plus"
          style={{ borderRadius: rounded ? 24 : radii.md }}
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <V.InputGroup
            hideLabel
            label="Message"
            editable={!voice}
            placeholder={
              voice ? "Record and send audio..." : "Send a message..."
            }
            containerStyle={
              rounded ? { borderRadius: 24, paddingRight: 6 } : undefined
            }
            end={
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
          />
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
    <View style={row}>
      <V.Button variant="outline" style={left}>
        Follow
      </V.Button>
      <V.DropdownMenu
        label="Conversation options"
        trigger={<Glyph name="CaretDown" size={16} />}
        triggerStyle={{ ...right, paddingHorizontal: 9, minHeight: 38 }}
        align="end"
        menuWidth={192}
        actions={conversationActions.map(([label, name], i) => ({
          value: label,
          label,
          icon: (
            <Glyph
              name={name}
              size={16}
              color={i === 6 ? p.destructive : undefined}
            />
          ),
          group: i === 6 ? "#danger" : undefined,
          destructive: i === 6,
        }))}
      />
    </View>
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
        <View style={{ ...row, flex: 1 }}>
          <View style={{ width: 60 }}>
            <V.Select
              hideLabel
              value={currency}
              label="Currency"
              options={currencies}
              onValueChange={setCurrency}
              displayValue={(option) => option.value}
              triggerStyle={{ ...left, paddingHorizontal: 10 }}
              menuWidth={162}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <V.Input
              hideLabel
              label="Amount"
              placeholder="10.00"
              keyboardType="decimal-pad"
              style={right}
            />
          </View>
        </View>
        <V.Action
          framed
          accessibilityLabel="Send"
          style={{
            width: 38,
            minHeight: 38,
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
    <View style={row}>
      <V.Button
        variant="outline"
        startIcon={<Glyph name="Robot" />}
        style={left}
      >
        Copilot
      </V.Button>
      <V.Button
        ref={anchor}
        accessibilityState={{ expanded: open }}
        accessibilityLabel="Open Popover"
        variant="outline"
        size="icon"
        icon="caret-down"
        style={right}
        onPress={() => setOpen(!open)}
      />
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
                label="Task Description"
                hideLabel
                placeholder="I need to..."
              />
              <Hint>Copilot will open a pull request for review.</Hint>
            </View>
          </View>
        </V.Overlay>
      )}
    </View>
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
