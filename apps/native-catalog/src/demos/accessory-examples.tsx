import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Clipboard, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

function Accessory({
  children,
  action,
}: {
  children?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <DemoRow style={{ justifyContent: "flex-start", flexShrink: 1 }}>
        {children}
      </DemoRow>
      {action}
    </View>
  )
}
function SmallAction({
  name,
  icon,
  onPress,
}: {
  name: string
  icon: React.ComponentProps<typeof DemoIcon>["name"]
  onPress: () => void
}) {
  return (
    <V.Action
      accessibilityLabel={name}
      onPress={onPress}
      style={{
        minHeight: 24,
        width: 24,
        justifyContent: "center",
        paddingHorizontal: 0,
        paddingVertical: 0,
      }}
    >
      <DemoIcon name={icon} size={14} />
    </V.Action>
  )
}
const scriptPlaceholder = "console.log('Hello, world!');"
function BlockInput({ end = false }: { end?: boolean }) {
  const [text, set] = useState("")
  return (
    <DemoFrame width={384} gap={24}>
      <View style={{ gap: 8 }}>
        <V.InputGroup
          label="Input"
          placeholder={end ? "Enter amount" : "Enter your name"}
          top={!end && <Hint>Full Name</Hint>}
          bottom={end && <Hint>USD</Hint>}
        />
        <Hint>
          {end
            ? "Footer positioned below the input."
            : "Header positioned above the input."}
        </Hint>
      </View>
      <View style={{ gap: 8 }}>
        <V.InputGroup
          label="Textarea"
          multiline
          placeholder={end ? "Write a comment..." : scriptPlaceholder}
          value={text}
          onChangeText={set}
          maxLength={end ? 280 : undefined}
          top={
            !end && (
              <Accessory
                action={
                  <SmallAction
                    name="Copy"
                    icon="Copy"
                    onPress={() => Clipboard.setString(text)}
                  />
                }
              >
                <DemoIcon name="FileCode" muted />
                <V.Text type="metadata">script.js</V.Text>
              </Accessory>
            )
          }
          bottom={
            end && (
              <Accessory
                action={
                  <V.Button size="sm" variant="default" onPress={() => set("")}>
                    Post
                  </V.Button>
                }
              >
                <Hint>{text.length}/280</Hint>
              </Accessory>
            )
          }
        />
        <Hint>
          {end
            ? "Footer positioned below the textarea."
            : "Header positioned above the textarea."}
        </Hint>
      </View>
    </DemoFrame>
  )
}
function GroupText() {
  const [text, set] = useState("")
  return (
    <DemoFrame width={384} gap={24}>
      <V.InputGroup
        label="Amount"
        hideLabel
        placeholder="0.00"
        keyboardType="decimal-pad"
        start={<Hint>$</Hint>}
        end={<Hint>USD</Hint>}
      />
      <V.InputGroup
        label="Website"
        hideLabel
        placeholder="example.com"
        start={<Hint>https://</Hint>}
        end={<Hint>.com</Hint>}
      />
      <V.InputGroup
        label="Username"
        hideLabel
        placeholder="Enter your username"
        end={<Hint>@company.com</Hint>}
      />
      <V.InputGroup
        label="Message"
        hideLabel
        multiline
        placeholder="Enter your message"
        value={text}
        onChangeText={set}
        maxLength={120}
        bottom={<Hint>{120 - text.length} characters left</Hint>}
      />
    </DemoFrame>
  )
}
function SpinnerFields() {
  return (
    <DemoFrame width={448} gap={16}>
      <V.InputGroup
        label="Message"
        hideLabel
        editable={false}
        placeholder="Send a message..."
        end={<V.Spinner />}
      />
      <V.InputGroup
        label="Message"
        hideLabel
        editable={false}
        multiline
        placeholder="Send a message..."
        bottom={
          <Accessory
            action={
              <V.Button
                variant="default"
                size="icon-sm"
                accessibilityLabel="Send"
                icon="arrow-up"
              />
            }
          >
            <V.Spinner />
            <Hint>Validating...</Hint>
          </Accessory>
        }
      />
    </DemoFrame>
  )
}
function GroupTextarea() {
  const p = V.usePalette(),
    [code, set] = useState(""),
    [cursor, position] = useState(0)
  const before = code.slice(0, cursor).split("\n")
  return (
    <DemoFrame width={448}>
      <V.InputGroup
        label="Script"
        hideLabel
        multiline
        value={code}
        onChangeText={set}
        placeholder={scriptPlaceholder}
        onSelectionChange={(e) => position(e.nativeEvent.selection.start)}
        style={{ height: 200 }}
        top={
          <View
            style={{
              borderBottomWidth: 1,
              borderColor: p.border,
              paddingBottom: 4,
            }}
          >
            <Accessory
              action={
                <DemoRow gap={0}>
                  <SmallAction
                    name="Refresh"
                    icon="ArrowClockwise"
                    onPress={() => set("")}
                  />
                  <SmallAction
                    name="Copy"
                    icon="Copy"
                    onPress={() => Clipboard.setString(code)}
                  />
                </DemoRow>
              }
            >
              <DemoIcon name="Code" muted />
              <V.Text type="metadata">script.js</V.Text>
            </Accessory>
          </View>
        }
        bottom={
          <View
            style={{ borderTopWidth: 1, borderColor: p.border, paddingTop: 4 }}
          >
            <Accessory
              action={
                <V.Button
                  variant="default"
                  size="sm"
                  endIcon={
                    <DemoIcon
                      name="ArrowElbowDownLeft"
                      color={p["primary-foreground"]}
                    />
                  }
                >
                  Run
                </V.Button>
              }
            >
              <Hint>
                Line {before.length}, Column {(before.at(-1)?.length ?? 0) + 1}
              </Hint>
            </Accessory>
          </View>
        }
      />
    </DemoFrame>
  )
}
function GrowingGroup() {
  const [height, setHeight] = useState(64),
    [value, set] = useState("")
  return (
    <DemoFrame width={384}>
      <V.InputGroup
        label="Message"
        hideLabel
        multiline
        value={value}
        onChangeText={set}
        placeholder="Autoresize textarea..."
        scrollEnabled={false}
        onContentSizeChange={(e) =>
          setHeight(Math.max(64, Math.ceil(e.nativeEvent.contentSize.height)))
        }
        style={{ height }}
        bottom={
          <Accessory
            action={
              <V.Button variant="default" size="sm" onPress={() => set("")}>
                Submit
              </V.Button>
            }
          />
        }
      />
    </DemoFrame>
  )
}
function GroupDropdown() {
  const [file, setFile] = useState(""),
    [search, setSearch] = useState("Search In...")
  const choices = (names: string[], fn: (value: string) => void) =>
    names.map((label) => ({ label, value: label, onSelect: () => fn(label) }))
  return (
    <DemoFrame width={384} gap={16}>
      <V.InputGroup
        label="File name"
        hideLabel
        value={file}
        onChangeText={setFile}
        placeholder="Enter file name"
        end={
          <V.DropdownMenu
            label="More"
            bare
            trigger={<DemoIcon name="DotsThree" />}
            triggerStyle={{
              minHeight: 24,
              paddingHorizontal: 2,
              paddingVertical: 0,
            }}
            align="end"
            actions={choices(
              ["Settings", "Copy path", "Open location"],
              (v) => {
                if (v === "Copy path") Clipboard.setString(file)
              }
            )}
          />
        }
      />
      <V.InputGroup
        label="Search"
        hideLabel
        placeholder="Enter search query"
        end={
          <V.DropdownMenu
            label={search}
            bare
            trigger={
              <DemoRow>
                <V.Text type="caption">{search}</V.Text>
                <DemoIcon name="CaretDown" size={12} />
              </DemoRow>
            }
            triggerStyle={{
              minHeight: 24,
              paddingHorizontal: 2,
              paddingVertical: 0,
            }}
            align="end"
            actions={choices(
              ["Documentation", "Blog Posts", "Changelog"],
              setSearch
            )}
          />
        }
      />
    </DemoFrame>
  )
}
function GroupButtons() {
  const [copied, copy] = useState(false),
    [favorite, setFavorite] = useState(false),
    [info, setInfo] = useState(false),
    [search, setSearch] = useState("")
  const anchor = React.useRef<View>(null),
    p = V.usePalette()
  return (
    <DemoFrame width={384} gap={24}>
      <V.InputGroup
        hideLabel
        label="Link"
        editable={false}
        placeholder="https://x.com/shadcn"
        end={
          <SmallAction
            name="Copy"
            icon={copied ? "Check" : "Copy"}
            onPress={() => {
              Clipboard.setString("https://x.com/shadcn")
              copy(true)
            }}
          />
        }
      />
      <V.InputGroup
        label="Website address"
        hideLabel
        start={
          <DemoRow>
            <V.Action
              ref={anchor}
              accessibilityLabel="Connection information"
              style={{
                width: 26,
                minHeight: 26,
                paddingVertical: 0,
                paddingHorizontal: 0,
                justifyContent: "center",
                backgroundColor: p.secondary,
                borderRadius: 4,
              }}
              onPress={() => setInfo(true)}
            >
              <DemoIcon name="Info" size={14} />
            </V.Action>
            <Hint>https://</Hint>
          </DemoRow>
        }
        end={
          <V.Action
            accessibilityLabel="Favorite"
            accessibilityState={{ selected: favorite }}
            style={{ minHeight: 24, paddingHorizontal: 2, paddingVertical: 0 }}
            onPress={() => setFavorite(!favorite)}
          >
            <DemoIcon
              name="Star"
              size={14}
              color={favorite ? "#2563eb" : undefined}
            />
          </V.Action>
        }
      />
      {info && (
        <V.Overlay
          onDismiss={() => setInfo(false)}
          placement="popover"
          returnFocus={anchor}
          anchor={anchor}
          align="start"
        >
          <V.Text type="label">Your connection is not secure.</V.Text>
          <Hint>
            You should not enter any sensitive information on this site.
          </Hint>
        </V.Overlay>
      )}
      <V.InputGroup
        label="Search"
        hideLabel
        value={search}
        onChangeText={setSearch}
        placeholder="Type to search..."
        end={
          <V.Button size="xs" variant="secondary">
            Search
          </V.Button>
        }
      />
    </DemoFrame>
  )
}
function OtpForm() {
  const [code, set] = useState(""),
    [required, mark] = useState(false),
    top = useArticleTop(),
    p = V.usePalette()
  const link = {
    textDecorationLine: "underline" as const,
    color: p["muted-foreground"],
  }
  return (
    <DemoFrame width={448}>
      <V.Card style={{ padding: 24, gap: 20 }}>
        <View style={{ gap: 4 }}>
          <V.Text
            type="body-strong"
            style={{ fontSize: 16, lineHeight: 20, fontWeight: "500" }}
          >
            Verify your login
          </V.Text>
          <Hint>
            Enter the verification code we sent to your email address:{" "}
            <V.Text type="label">m@example.com</V.Text>.
          </Hint>
        </View>
        <View style={{ gap: 8 }}>
          <Accessory
            action={
              <V.Button
                variant="outline"
                size="xs"
                startIcon={<DemoIcon name="ArrowClockwise" size={12} />}
                onPress={() => {
                  set("")
                  mark(false)
                }}
              >
                Resend Code
              </V.Button>
            }
          >
            <V.Text type="label">Verification code</V.Text>
          </Accessory>
          <V.InputOTP
            label="Verification code"
            hideLabel
            groupSize={3}
            size="lg"
            value={code}
            onValueChange={set}
            invalid={required && code.length !== 6}
          />
          <V.Text
            accessibilityRole="link"
            onPress={top}
            type="body-sm"
            style={link}
          >
            I no longer have access to this email address.
          </V.Text>
        </View>
        <V.Button
          style={{ alignSelf: "stretch" }}
          variant="default"
          onPress={() => mark(true)}
        >
          Verify
        </V.Button>
        <V.Text type="body-sm" style={{ color: p["muted-foreground"] }}>
          Having trouble signing in?{" "}
          <V.Text
            accessibilityRole="link"
            onPress={top}
            type="body-sm"
            style={link}
          >
            Contact support
          </V.Text>
        </V.Text>
      </V.Card>
    </DemoFrame>
  )
}
function KbdTooltips() {
  const p = V.usePalette()
  return (
    <DemoRow gap={0}>
      {[
        ["Save", "Save Changes", ["S"]],
        ["Print", "Print Document", ["Ctrl", "P"]],
      ].map(([label, hint, keys]) => (
        <V.HoverCard
          key={String(label)}
          label={String(label)}
          tooltip
          preferredWidth={String(label) === "Save" ? 145 : 198}
          trigger={<V.Text type="label">{label}</V.Text>}
        >
          <DemoRow gap={6}>
            <V.Text type="caption" style={{ color: p.background }}>
              {hint}
            </V.Text>
            {(keys as string[]).map((k) => (
              <V.Kbd key={k} inverse>
                {k}
              </V.Kbd>
            ))}
          </DemoRow>
        </V.HoverCard>
      ))}
    </DemoRow>
  )
}
export const accessoryExamples = {
  "input-group-block-start": () => <BlockInput />,
  "input-group-block-end": () => <BlockInput end />,
  "input-group-text": GroupText,
  "input-group-textarea": GroupTextarea,
  "input-group-custom": GrowingGroup,
  "input-group-dropdown": GroupDropdown,
  "input-group-button": GroupButtons,
  "input-otp-form": OtpForm,
  "spinner-input-group": SpinnerFields,
  "kbd-tooltip": KbdTooltips,
  "kbd-group": () => (
    <DemoRow gap={4}>
      <Hint>Use</Hint>
      <V.Kbd>Ctrl + B</V.Kbd>
      <V.Kbd>Ctrl + K</V.Kbd>
      <Hint>to open the command palette</Hint>
    </DemoRow>
  ),
  "kbd-input-group": () => (
    <DemoFrame width={320}>
      <V.InputGroup
        label="Search"
        hideLabel
        placeholder="Search..."
        start={<DemoIcon name="MagnifyingGlass" muted />}
        end={
          <DemoRow gap={4}>
            <V.Kbd>⌘</V.Kbd>
            <V.Kbd>K</V.Kbd>
          </DemoRow>
        }
      />
    </DemoFrame>
  ),
}
