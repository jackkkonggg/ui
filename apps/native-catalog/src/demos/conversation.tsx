import React, { useEffect, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  Clipboard,
  Linking,
  NativeModules,
  Platform,
  Share,
  useWindowDimensions,
  View,
} from "react-native"

import { ChatPreview } from "../home/messages"
import { AttachmentPhoto } from "./attachment-photo"
import lines from "./code-lines.json"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

const photos = [
  {
    name: "workspace.png",
    meta: "PNG · 820 KB",
    alt: "Workspace",
    image: require("./assets/workspace.jpg"),
  },
  {
    name: "desk-reference.jpg",
    meta: "JPG · 1.1 MB",
    alt: "Desk",
    image: require("./assets/desk.jpg"),
  },
  {
    name: "office-reference.jpg",
    meta: "JPG · 940 KB",
    alt: "Office",
    image: require("./assets/office.jpg"),
  },
]
export function Attachments() {
  const [upload, setUpload] = useState(true),
    [code, setCode] = useState(true)
  return (
    <DemoFrame width={384}>
      <View style={{ gap: 12, paddingVertical: 48 }}>
        <V.ScrollFadeView
          horizontal
          fadeStart={false}
          fadeEnd={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
        >
          {photos.map((photo) => (
            <V.Attachment
              key={photo.name}
              filename={photo.name}
              detail={photo.meta}
              preview={
                <AttachmentPhoto source={photo.image} label={photo.alt} />
              }
            />
          ))}
        </V.ScrollFadeView>
        {upload && (
          <V.Attachment
            filename="sales-dashboard.pdf"
            detail="Uploading · 64%"
            uploading
            onRemove={() => setUpload(false)}
          />
        )}
        {code && (
          <V.Attachment
            filename="message-renderer.tsx"
            detail="TypeScript · 12 KB"
            icon={<DemoIcon name="FileCode" />}
            onRemove={() => setCode(false)}
          />
        )}
      </View>
    </DemoFrame>
  )
}
function ChatBubble({
  text,
  outgoing = false,
  reaction,
}: {
  text: string
  outgoing?: boolean
  reaction?: string
}) {
  const p = V.usePalette()
  return (
    <View
      style={{
        alignSelf: outgoing ? "flex-end" : "flex-start",
        maxWidth: "80%",
      }}
    >
      <V.Bubble outgoing={outgoing}>{text}</V.Bubble>
      {reaction && (
        <View
          style={{
            position: "absolute",
            right: 9,
            bottom: -21,
            backgroundColor: p.muted,
            borderWidth: 3,
            borderColor: p.card,
            borderRadius: 16,
            paddingHorizontal: 6,
            paddingVertical: 2,
          }}
        >
          <V.Text type="body-sm" style={{ lineHeight: 20 }}>
            {reaction}
          </V.Text>
        </View>
      )}
    </View>
  )
}
export function Bubbles() {
  return (
    <DemoFrame width={384}>
      <View style={{ gap: 32, paddingVertical: 48 }}>
        <ChatBubble outgoing text="Hey there! what's up?" />
        <View style={{ gap: 8 }}>
          <ChatBubble text="Hey! Want to see chat bubbles?" />
          <ChatBubble
            text="I can group messages, switch sides, and keep the whole thread easy to scan."
            reaction="👍"
          />
        </View>
        <ChatBubble outgoing text="Sure. Hit me with your best demo." />
        <ChatBubble
          text="Yes. You are reading a demo that is demoing itself. Very meta. Very on-brand."
          reaction="👍 🔥 👀 +2"
        />
      </View>
    </DemoFrame>
  )
}
export function Messages() {
  const p = V.usePalette()
  return (
    <DemoFrame width={384}>
      <View style={{ gap: 24, paddingVertical: 48 }}>
        {[
          ["Deploying to prod real quick."],
          ["It's 4:55 PM. On a Friday."],
          ["It's a one-line change."],
          ["It's always a one-line change 😭.", "Alright, let me take a look."],
        ].map((messages, i) => {
          const mine = i % 2 === 0
          return (
            <View
              key={i}
              style={{
                flexDirection: mine ? "row-reverse" : "row",
                gap: 8,
                alignItems: "flex-end",
              }}
            >
              <View style={{ marginBottom: i === 2 ? 32 : 0 }}>
                <V.Avatar>
                  <V.AvatarImage
                    src={
                      mine
                        ? require("./assets/avatar-10.jpg")
                        : require("./assets/avatar-02.jpg")
                    }
                    alt={mine ? "@me" : "@rabbit"}
                  />
                  <V.AvatarFallback>{mine ? "ME" : "ER"}</V.AvatarFallback>
                </V.Avatar>
              </View>
              <View
                style={{
                  flex: 1,
                  gap: 8,
                  alignItems: mine ? "flex-end" : "flex-start",
                }}
              >
                {messages.map((text, index) => (
                  <ChatBubble
                    key={text}
                    outgoing={mine}
                    text={text}
                    reaction={
                      i === 3 && index === messages.length - 1
                        ? "👍"
                        : undefined
                    }
                  />
                ))}
                {i === 2 && (
                  <V.Text
                    type="caption"
                    style={{
                      color: p["muted-foreground"],
                      lineHeight: 16,
                      fontWeight: "500",
                      marginTop: 2,
                      paddingHorizontal: 12,
                    }}
                  >
                    Delivered
                  </V.Text>
                )}
              </View>
            </View>
          )
        })}
        <View
          accessible
          accessibilityLiveRegion="polite"
          accessibilityLabel="Oliver is typing..."
          style={{ height: 20, justifyContent: "center" }}
        >
          <V.ShimmerText accessible={false} color={p["muted-foreground"]}>
            Oliver is typing...
          </V.ShimmerText>
        </View>
      </View>
    </DemoFrame>
  )
}
export function Markers() {
  return (
    <DemoFrame width={384}>
      <View style={{ gap: 32, paddingVertical: 48 }}>
        {[
          "Switched to a new branch",
          "Thinking...",
          "Conversation compacted",
          "Explored 4 files",
        ].map((label, i) =>
          i === 2 ? (
            <V.Marker key={label}>{label}</V.Marker>
          ) : (
            <DemoRow key={label} style={{ justifyContent: "flex-start" }}>
              {i === 1 ? (
                <V.Spinner />
              ) : (
                <DemoIcon
                  name={i === 0 ? "GitBranch" : "MagnifyingGlass"}
                  muted
                />
              )}
              {i === 1 ? (
                <View style={{ height: 20, justifyContent: "center" }}>
                  <V.ShimmerText>{label}</V.ShimmerText>
                </View>
              ) : (
                <Hint>{label}</Hint>
              )}
            </DemoRow>
          )
        )}
      </View>
    </DemoFrame>
  )
}
const question = "Why does pnpm install fail in CI?"
const answer =
  "The last commit bumped a version in package.json without updating pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally and commit the lockfile."
const steps = [
  [
    "Thought for 5s",
    "CI installs with a frozen lockfile, so the install stops when package.json and pnpm-lock.yaml disagree. I should check what the last commit changed, then reproduce the install.",
  ],
  ["Ran pnpm --version", "10.18.0"],
  [
    "Ran git diff --stat HEAD~1 -- package.json pnpm-lock.yaml",
    " package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)",
  ],
  [
    "Failed to run pnpm install --frozen-lockfile",
    'ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json',
  ],
  ["Used 2 sources", ""],
]
const runningTitles = [
  "Thinking",
  "Running pnpm --version",
  "Running git diff --stat HEAD~1 -- package.json pnpm-lock.yaml",
  "Running pnpm install --frozen-lockfile",
  "Using 2 sources",
]
const reasoningWords = steps[0][1].match(/\S+\s*/g) ?? []
const answerWords = answer.match(/\S+\s*/g) ?? []
const stageDelays = [40, 700, 900, 1200, 1000, 20]

export function TraceSteps() {
  const p = V.usePalette()
  const [open, setOpen] = useState<Record<number, boolean>>({})
  const [replay, setReplay] = useState({ stage: 6, words: 0 })
  const { stage, words } = replay
  useEffect(() => {
    if (stage >= stageDelays.length) return
    const streamed =
      stage === 0 ? reasoningWords : stage === 5 ? answerWords : []
    const timer = setTimeout(
      () =>
        setReplay(
          words < streamed.length
            ? { stage, words: words + 1 }
            : { stage: stage + 1, words: 0 }
        ),
      stageDelays[stage]
    )
    return () => clearTimeout(timer)
  }, [stage, words])
  return (
    <DemoFrame width={384}>
      <View style={{ gap: 16, paddingVertical: 24 }}>
        <View style={{ alignSelf: "flex-end", maxWidth: "80%" }}>
          <V.Bubble outgoing variant="muted">
            {question}
          </V.Bubble>
        </View>
        <View style={{ gap: 8 }}>
          {steps.slice(0, stage + 1).map(([label, description], i) => {
            const running = stage === i
            const title = running ? runningTitles[i] : label
            const status = running ? "running" : i === 3 ? "error" : "default"
            const icon = running ? (
              <V.Spinner />
            ) : (
              <DemoIcon
                name={
                  i === 3 ? "WarningCircle" : i === 4 ? "Globe" : "CheckCircle"
                }
                size={16}
                color={i === 3 ? p.destructive : p["muted-foreground"]}
              />
            )
            if (running && (i === 0 ? words === 0 : i < 4)) {
              return (
                <V.TraceLine
                  key={label}
                  title={title}
                  status={status}
                  icon={icon}
                />
              )
            }
            return (
              <V.TraceDisclosure
                key={label}
                title={title}
                status={status}
                icon={icon}
                expanded={open[i] ?? (i === 0 ? running : i === 2)}
                onExpandedChange={(value) =>
                  setOpen((current) => ({ ...current, [i]: value }))
                }
              >
                {i === 4 ? (
                  [
                    [
                      "pnpm install | pnpm.io",
                      "https://pnpm.io/cli/install#--frozen-lockfile",
                    ],
                    [
                      "Continuous Integration | pnpm.io",
                      "https://pnpm.io/continuous-integration",
                    ],
                  ].map(([title, url]) => (
                    <V.TraceLine
                      key={url}
                      title={title}
                      link
                      icon={<DemoIcon name="Globe" size={14} muted />}
                      trailing={
                        <DemoIcon name="ArrowUpRight" size={14} muted />
                      }
                      onPress={() => void Linking.openURL(url)}
                    />
                  ))
                ) : (
                  <View
                    style={
                      i === 0
                        ? undefined
                        : {
                            padding: 12,
                            borderWidth: 1,
                            borderColor: p.input,
                            backgroundColor:
                              p === colors.dark ? "#ffffff0b" : "transparent",
                            borderRadius: radii.lg,
                          }
                    }
                  >
                    <V.Text
                      selectable
                      type={i === 0 ? "body-sm" : "metadata"}
                      style={{
                        fontSize: i === 0 ? 14 : 12,
                        lineHeight: i === 0 ? 22.75 : 19.5,
                        top: Platform.OS === "macos" && i !== 0 ? -1 : 0,
                        color: i === 3 ? p.destructive : p.foreground,
                      }}
                    >
                      {i === 0 && running
                        ? reasoningWords.slice(0, words).join("")
                        : description}
                    </V.Text>
                  </View>
                )}
              </V.TraceDisclosure>
            )
          })}
        </View>
        {(stage === 6 || (stage === 5 && words > 0)) && (
          <V.Text type="body-sm" style={{ lineHeight: 20 }}>
            {stage === 6 ? answer : answerWords.slice(0, words).join("")}
          </V.Text>
        )}
        {stage === 6 && (
          <V.Button
            variant="outline"
            size="sm"
            style={{ alignSelf: "flex-start" }}
            onClick={() => {
              setOpen({})
              setReplay({ stage: 0, words: 0 })
            }}
          >
            Replay
          </V.Button>
        )}
      </View>
    </DemoFrame>
  )
}
const code = lines
  .map((line) => line.map((token) => token[0]).join(""))
  .join("\n")
export function CodeSample() {
  const { fontScale } = useWindowDimensions()
  const p = V.usePalette(),
    dark = p === colors.dark,
    [wrap, set] = useState(false),
    [copied, mark] = useState(false),
    [error, report] = useState("")
  async function save() {
    try {
      if (Platform.OS === "macos")
        await NativeModules.VegaCatalogExport.saveCode(code)
      else
        await Share.share(
          { message: code, title: "route.ts" },
          { subject: "route.ts" }
        )
      report("")
    } catch {
      report("Couldn’t save the code. Try again.")
    }
  }
  // AppKit places the Plex Mono baseline lower in a relaxed line box.
  const codeTop = Platform.OS === "macos" ? -fontScale : 0
  const body = (
    <View style={{ minWidth: "100%", paddingTop: 8, paddingBottom: 16 }}>
      {lines.map((line, i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            paddingHorizontal: 16,
            gap: 12,
            height: wrap || fontScale !== 1 ? undefined : 22.75,
            backgroundColor: i >= 5 && i <= 9 ? p.muted : "transparent",
          }}
        >
          <V.Text
            accessible={false}
            type="metadata"
            style={{
              width: 24,
              top: codeTop,
              fontSize: 14,
              lineHeight: 22.75,
              textAlign: "right",
              color: p["muted-foreground"],
            }}
          >
            {i + 1}
          </V.Text>
          <V.Text
            selectable
            type="metadata"
            style={{
              lineHeight: 22.75,
              fontSize: 14,
              top: codeTop,
              flexShrink: wrap ? 1 : 0,
            }}
          >
            {line.map(([content, light, night], j) => (
              <V.Text
                key={j}
                type="metadata"
                style={{
                  fontSize: 14,
                  lineHeight: 22.75,
                  color: (dark ? night : light) ?? p.foreground,
                }}
              >
                {content}
              </V.Text>
            ))}
          </V.Text>
        </View>
      ))}
    </View>
  )
  return (
    <DemoFrame width={512}>
      <V.Card
        style={{
          padding: 0,
          gap: 0,
          overflow: "hidden",
          borderColor: p.input,
          backgroundColor: dark ? "#ffffff0b" : "transparent",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 4,
            alignItems: "center",
            paddingLeft: 16,
            paddingRight: 10,
            paddingTop: 16,
            height: 36,
          }}
        >
          <DemoIcon name="FileCode" size={16} />
          <View style={{ flex: 1 }}>
            <V.Text
              type="label"
              numberOfLines={1}
              style={{ lineHeight: 20, marginLeft: 2 }}
            >
              app/api/chat/route.ts
            </V.Text>
          </View>
          {(
            [
              ["ArrowUDownLeft", "Wrap lines", () => set(!wrap)],
              ["Download", "Download", save],
              [
                copied ? "Check" : "Copy",
                copied ? "Copied" : "Copy code",
                () => {
                  Clipboard.setString(code)
                  mark(true)
                },
              ],
            ] as const
          ).map(([name, label, action], i) => (
            <V.Action
              key={i}
              accessibilityLabel={label}
              active={i === 0 && wrap}
              onPress={action}
              style={{
                padding: 2,
                minHeight: 24,
                width: 24,
                justifyContent: "center",
                paddingHorizontal: 2,
                paddingVertical: 2,
              }}
            >
              <DemoIcon name={name} size={12} color={p["muted-foreground"]} />
            </V.Action>
          ))}
        </View>
        {wrap ? (
          body
        ) : (
          <V.ScrollFadeView
            horizontal
            fadeStart={false}
            fadeEnd={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {body}
          </V.ScrollFadeView>
        )}
        {!!error && <Hint>{error}</Hint>}
      </V.Card>
    </DemoFrame>
  )
}
export function MessageScrollerDemo() {
  const p = V.usePalette()
  return (
    <DemoFrame width={384} gap={16}>
      <ChatPreview />
      <V.Text
        type="caption"
        style={{
          textAlign: "center",
          lineHeight: 16,
          color: p["muted-foreground"],
        }}
      >
        Demo is read only. Press send to send messages.
      </V.Text>
    </DemoFrame>
  )
}
