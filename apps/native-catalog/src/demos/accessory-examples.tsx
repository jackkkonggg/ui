import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Clipboard, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"
import { OtpSlots } from "./otp-slots"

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
        <V.Field>
          <V.FieldLabel>Input</V.FieldLabel>
          <V.InputGroup>
            <V.InputGroupInput
              placeholder={end ? "Enter amount" : "Enter your name"}
            />
            <V.InputGroupAddon align="block-start">
              {!end && <Hint>Full Name</Hint>}
            </V.InputGroupAddon>
            <V.InputGroupAddon align="block-end">
              {end && <Hint>USD</Hint>}
            </V.InputGroupAddon>
          </V.InputGroup>
        </V.Field>
        <Hint>
          {end
            ? "Footer positioned below the input."
            : "Header positioned above the input."}
        </Hint>
      </View>
      <View style={{ gap: 8 }}>
        <V.Field>
          <V.FieldLabel>Textarea</V.FieldLabel>
          <V.InputGroup>
            <V.InputGroupInput
              multiline
              placeholder={end ? "Write a comment..." : scriptPlaceholder}
              value={text}
              onChangeText={set}
              maxLength={end ? 280 : undefined}
            />
            <V.InputGroupAddon align="block-start">
              {!end && (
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
              )}
            </V.InputGroupAddon>
            <V.InputGroupAddon align="block-end">
              {end && (
                <Accessory
                  action={
                    <V.Button
                      size="sm"
                      variant="default"
                      onClick={() => set("")}
                    >
                      Post
                    </V.Button>
                  }
                >
                  <Hint>{text.length}/280</Hint>
                </Accessory>
              )}
            </V.InputGroupAddon>
          </V.InputGroup>
        </V.Field>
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
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Amount"
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
        <V.InputGroupAddon>{<Hint>$</Hint>}</V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {<Hint>USD</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Website" placeholder="example.com" />
        <V.InputGroupAddon>{<Hint>https://</Hint>}</V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {<Hint>.com</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Username"
          placeholder="Enter your username"
        />
        <V.InputGroupAddon align="inline-end">
          {<Hint>@company.com</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Message"
          multiline
          placeholder="Enter your message"
          value={text}
          onChangeText={set}
          maxLength={120}
        />
        <V.InputGroupAddon align="block-end">
          {<Hint>{120 - text.length} characters left</Hint>}
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}
function SpinnerFields() {
  return (
    <DemoFrame width={448} gap={16}>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Message"
          disabled
          placeholder="Send a message..."
        />
        <V.InputGroupAddon align="inline-end">
          <V.Spinner />
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Message"
          disabled
          multiline
          placeholder="Send a message..."
        />
        <V.InputGroupAddon align="block-end">
          {
            <Accessory
              action={
                <V.Button variant="default" size="icon-sm" aria-label="Send">
                  <V.Icon name="arrow-up" />
                </V.Button>
              }
            >
              <V.Spinner />
              <Hint>Validating...</Hint>
            </Accessory>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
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
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Script"
          multiline
          value={code}
          onChangeText={set}
          placeholder={scriptPlaceholder}
          onSelectionChange={(e) => position(e.nativeEvent.selection.start)}
          style={{ height: 200 }}
        />
        <V.InputGroupAddon align="block-start">
          {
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
        </V.InputGroupAddon>
        <V.InputGroupAddon align="block-end">
          {
            <View
              style={{
                borderTopWidth: 1,
                borderColor: p.border,
                paddingTop: 4,
              }}
            >
              <Accessory
                action={
                  <V.Button variant="default" size="sm">
                    Run
                    <DemoIcon
                      name="ArrowElbowDownLeft"
                      color={p["primary-foreground"]}
                    />
                  </V.Button>
                }
              >
                <Hint>
                  Line {before.length}, Column{" "}
                  {(before.at(-1)?.length ?? 0) + 1}
                </Hint>
              </Accessory>
            </View>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}
function GrowingGroup() {
  const [height, setHeight] = useState(64),
    [value, set] = useState("")
  return (
    <DemoFrame width={384}>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Message"
          multiline
          value={value}
          onChangeText={set}
          placeholder="Autoresize textarea..."
          scrollEnabled={false}
          onContentSizeChange={(e) =>
            setHeight(Math.max(64, Math.ceil(e.nativeEvent.contentSize.height)))
          }
          style={{ height }}
        />
        <V.InputGroupAddon align="block-end">
          {
            <Accessory
              action={
                <V.Button variant="default" size="sm" onClick={() => set("")}>
                  Submit
                </V.Button>
              }
            />
          }
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  )
}
function GroupDropdown() {
  const [file, setFile] = useState(""),
    [search, setSearch] = useState("Search In...")
  return (
    <DemoFrame width={384} gap={16}>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="File name"
          value={file}
          onChangeText={setFile}
          placeholder="Enter file name"
        />
        <V.InputGroupAddon align="inline-end">
          {
            <V.DropdownMenu>
              <V.DropdownMenuTrigger
                aria-label="More"
                style={{
                  minHeight: 24,
                  paddingHorizontal: 2,
                  paddingVertical: 0,
                }}
              >
                <DemoIcon name="DotsThree" />
              </V.DropdownMenuTrigger>
              <V.DropdownMenuContent align="end">
                {["Settings", "Copy path", "Open location"].map((label) => (
                  <V.DropdownMenuItem
                    key={label}
                    onSelect={() => {
                      if (label === "Copy path") Clipboard.setString(file)
                    }}
                  >
                    {label}
                  </V.DropdownMenuItem>
                ))}
              </V.DropdownMenuContent>
            </V.DropdownMenu>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Search"
          placeholder="Enter search query"
        />
        <V.InputGroupAddon align="inline-end">
          {
            <V.DropdownMenu>
              <V.DropdownMenuTrigger
                aria-label={search}
                style={{
                  minHeight: 24,
                  paddingHorizontal: 2,
                  paddingVertical: 0,
                }}
              >
                {
                  <DemoRow>
                    <V.Text type="caption">{search}</V.Text>
                    <DemoIcon name="CaretDown" size={12} />
                  </DemoRow>
                }
              </V.DropdownMenuTrigger>
              <V.DropdownMenuContent align="end">
                {["Documentation", "Blog Posts", "Changelog"].map((label) => (
                  <V.DropdownMenuItem
                    key={label}
                    onSelect={() => setSearch(label)}
                  >
                    {label}
                  </V.DropdownMenuItem>
                ))}
              </V.DropdownMenuContent>
            </V.DropdownMenu>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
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
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Link"
          disabled
          placeholder="https://x.com/shadcn"
        />
        <V.InputGroupAddon align="inline-end">
          {
            <SmallAction
              name="Copy"
              icon={copied ? "Check" : "Copy"}
              onPress={() => {
                Clipboard.setString("https://x.com/shadcn")
                copy(true)
              }}
            />
          }
        </V.InputGroupAddon>
      </V.InputGroup>
      <V.InputGroup>
        <V.InputGroupInput aria-label="Website address" />
        <V.InputGroupAddon>
          {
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
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {
            <V.Action
              accessibilityLabel="Favorite"
              accessibilityState={{ selected: favorite }}
              style={{
                minHeight: 24,
                paddingHorizontal: 2,
                paddingVertical: 0,
              }}
              onPress={() => setFavorite(!favorite)}
            >
              <DemoIcon
                name="Star"
                size={14}
                color={favorite ? "#2563eb" : undefined}
              />
            </V.Action>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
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
      <V.InputGroup>
        <V.InputGroupInput
          aria-label="Search"
          value={search}
          onChangeText={setSearch}
          placeholder="Type to search..."
        />
        <V.InputGroupAddon align="inline-end">
          {
            <V.Button size="xs" variant="secondary">
              Search
            </V.Button>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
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
                onClick={() => {
                  set("")
                  mark(false)
                }}
              >
                <DemoIcon name="ArrowClockwise" size={12} />
                Resend Code
              </V.Button>
            }
          >
            <V.Text type="label">Verification code</V.Text>
          </Accessory>
          <V.InputOTP
            aria-label="Verification code"
            size="lg"
            value={code}
            onValueChange={set}
            aria-invalid={required && code.length !== 6}
          >
            <OtpSlots length={6} group={3} />
          </V.InputOTP>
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
          onClick={() => mark(true)}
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
  return (
    <DemoRow gap={0}>
      {[
        ["Save", "Save Changes", ["S"]],
        ["Print", "Print Document", ["Ctrl", "P"]],
      ].map(([label, hint, keys]) => (
        <V.Tooltip key={String(label)}>
          <V.TooltipTrigger>{label}</V.TooltipTrigger>
          <V.TooltipContent
            preferredWidth={String(label) === "Save" ? 145 : 198}
          >
            <DemoRow gap={6}>
              <V.Text type="caption">{hint}</V.Text>
              {(keys as string[]).map((k) => (
                <V.Kbd key={k}>{k}</V.Kbd>
              ))}
            </DemoRow>
          </V.TooltipContent>
        </V.Tooltip>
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
      <V.InputGroup>
        <V.InputGroupInput aria-label="Search" placeholder="Search..." />
        <V.InputGroupAddon>
          <DemoIcon name="MagnifyingGlass" muted />
        </V.InputGroupAddon>
        <V.InputGroupAddon align="inline-end">
          {
            <DemoRow gap={4}>
              <V.Kbd>⌘</V.Kbd>
              <V.Kbd>K</V.Kbd>
            </DemoRow>
          }
        </V.InputGroupAddon>
      </V.InputGroup>
    </DemoFrame>
  ),
}
