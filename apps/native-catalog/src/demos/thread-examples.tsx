import React, { useEffect, useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import {
  Clipboard,
  Image,
  NativeModules,
  Platform,
  Share,
  View,
} from "react-native"

import {
  researchAttachmentLink,
  ResearchSummaryPreview,
} from "../attachment-preview"
import { useArticleAnchor } from "../example-viewport"
import { Glyph } from "../galleries/glyph"
import { AttachmentImage, AttachmentPhoto } from "./attachment-photo"
import { DemoFrame, DemoIcon, Hint } from "./layout"
import fixtures from "./thread-fixtures.json"

type BubbleFixture = {
  text: string
  variant: string
  end: boolean
  group: boolean
  reactions: string
  reactionAlign?: string
  side?: string
  collapsible: boolean
}
type MarkerFixture = {
  text: string
  variant: string
  icon?: string
  vertical: boolean
}
type FileFixture = {
  name: string
  meta?: string
  alt?: string
  src?: string
  icon?: string
  state?: string
  description?: string
}
type MessageFixture = {
  end: boolean
  avatar?: string
  reserve: boolean
  header: string
  footer: string
  bubbles: BubbleFixture[]
  image?: string
  file: string
  detail: string
}
const photos: Record<string, number> = {
  "workspace.png": require("./assets/workspace.jpg"),
  "desk-reference.jpg": require("./assets/desk.jpg"),
  "office-reference.jpg": require("./assets/office.jpg"),
}
const avatars: Record<string, number> = {
  "/avatars/02.png": require("./assets/avatar-02.jpg"),
  "/avatars/03.png": require("./assets/avatar-03.jpg"),
  "/avatars/10.png": require("./assets/avatar-10.jpg"),
}
function TinyAction({
  label,
  icon,
  action,
  selected,
  size = 26,
  framed = false,
}: {
  label: string
  icon: string
  action: () => void
  selected?: boolean
  size?: number
  framed?: boolean
}) {
  const p = V.usePalette()
  return (
    <V.Action
      accessibilityLabel={label}
      active={selected}
      accessibilityState={selected === undefined ? undefined : { selected }}
      framed={framed}
      onPress={action}
      style={{
        width: size,
        minHeight: size,
        ...(framed && { backgroundColor: p.secondary }),
        paddingHorizontal: 0,
        paddingVertical: 0,
        justifyContent: "center",
      }}
    >
      <Glyph name={icon} size={14} color={p["muted-foreground"]} />
    </V.Action>
  )
}
function Notice({ message, clear }: { message: string; clear: () => void }) {
  return message ? (
    <V.Toast
      floating
      message={{ id: message, title: message }}
      onDismiss={clear}
    />
  ) : null
}
function InlineMarkdown({ text }: { text: string }) {
  const p = V.usePalette()
  return (
    <V.Text type="body-sm" style={{ lineHeight: 22 }}>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
        part.startsWith("**") ? (
          <V.Text type="label-strong" key={i}>
            {part.slice(2, -2)}
          </V.Text>
        ) : part.startsWith("`") ? (
          <V.Text key={i} type="metadata" style={{ backgroundColor: p.muted }}>
            {part.slice(1, -1)}
          </V.Text>
        ) : (
          part
        )
      )}
    </V.Text>
  )
}
function BubbleRow({
  row,
  kind,
  index,
}: {
  row: BubbleFixture
  kind: string
  index: number
}) {
  const p = V.usePalette(),
    [expanded, expand] = useState(false),
    [notice, say] = useState(""),
    [popover, show] = useState(false)
  const anchor = useRef<View>(null)
  const variant = row.variant as V.BubbleVariant
  const message =
    row.collapsible && !expanded ? row.text.slice(0, 180) + "..." : row.text
  const trigger = kind === "bubble-link-button" && index > 0
  const body = (
    <V.Bubble variant={variant} outgoing={row.end}>
      {row.collapsible ? (
        <>
          <V.Text type="body-sm" style={{ lineHeight: 22 }}>
            {message}
          </V.Text>
          <V.Button
            variant="link"
            accessibilityState={{ expanded }}
            onClick={() => expand(!expanded)}
            labelStyle={{ color: p["muted-foreground"] }}
            style={{
              paddingHorizontal: 0,
              paddingVertical: 0,
              gap: 4,
            }}
          >
            {expanded ? "Show less" : "Show more"}
            <V.DisclosureCaret open={expanded}>
              <DemoIcon name="CaretDown" size={14} muted />
            </V.DisclosureCaret>
          </V.Button>
        </>
      ) : variant === "ghost" ? (
        <InlineMarkdown text={message} />
      ) : (
        message
      )}
    </V.Bubble>
  )
  const special =
    kind === "bubble-popover" && index === 1
      ? "error"
      : kind === "bubble-tooltip" && index === 1
        ? "read"
        : kind === "bubble-reactions" && index === 3
          ? "run"
          : ""
  return (
    <View
      style={{
        alignSelf: row.end ? "flex-end" : "flex-start",
        maxWidth: variant === "ghost" ? "100%" : "80%",
      }}
    >
      {trigger ? (
        <V.Action
          accessibilityLabel={message}
          onPress={() =>
            say(
              [
                "",
                "You clicked forgot password",
                "You clicked help with subscription",
                "You clicked something else. Talk to a human.",
              ][index]
            )
          }
          style={{ paddingHorizontal: 0, paddingVertical: 0, minHeight: 0 }}
        >
          {body}
        </V.Action>
      ) : (
        body
      )}
      {(!!row.reactions || !!special) && (
        <View
          style={{
            position: "absolute",
            ...(row.side === "top" ? { top: -14 } : { bottom: -14 }),
            ...(row.reactionAlign === "start" ? { left: 10 } : { right: 10 }),
            borderColor: p.card,
            borderWidth: 2,
            backgroundColor: p.muted,
            borderRadius: radii.sm,
            paddingHorizontal: special ? 0 : 6,
          }}
        >
          {special === "error" ? (
            <V.Action
              ref={anchor}
              accessibilityLabel="Show error details"
              onPress={() => show(true)}
              style={{
                minHeight: 24,
                paddingHorizontal: 5,
                paddingVertical: 0,
              }}
            >
              <DemoIcon name="Info" size={14} />
            </V.Action>
          ) : special === "read" ? (
            <V.Tooltip>
              <V.TooltipTrigger
                aria-label="Read receipt"
                framed={false}
                style={{ minHeight: 24, paddingHorizontal: 4 }}
              >
                <DemoIcon name="Check" size={14} />
              </V.TooltipTrigger>
              <V.TooltipContent preferredWidth={208}>
                Read on Jan 5, 2026 at 4:32 PM
              </V.TooltipContent>
            </V.Tooltip>
          ) : special === "run" ? (
            <V.Action
              onPress={() => say("You clicked yes, running command...")}
              style={{ minHeight: 26, paddingVertical: 0 }}
            >
              Yes, run it
            </V.Action>
          ) : (
            <V.Text type="caption">{row.reactions}</V.Text>
          )}
        </View>
      )}
      {popover && (
        <V.Overlay
          anchor={anchor}
          returnFocus={anchor}
          trapFocus
          preferredWidth={310}
          onDismiss={() => show(false)}
        >
          <View style={{ padding: 16, gap: 6 }}>
            <V.Text type="label-strong">Command failed with exit code 1</V.Text>
            <Hint>ENOENT: no such file or directory, open pnpm-lock.yaml</Hint>
          </View>
        </V.Overlay>
      )}
      <Notice message={notice} clear={() => say("")} />
    </View>
  )
}
function BubbleExample({ id }: { id: keyof typeof fixtures.bubbles }) {
  const rows: BubbleFixture[] = fixtures.bubbles[id]
  const gap =
    id === "bubble-variants" || id === "bubble-reactions"
      ? 48
      : id === "bubble-popover" || id === "bubble-tooltip"
        ? 16
        : 32
  return (
    <DemoFrame width={384}>
      <View style={{ paddingVertical: 48 }}>
        {rows.map((r, i) => (
          <View
            key={i}
            style={{
              marginTop: i === 0 ? 0 : r.group && rows[i - 1].group ? 8 : gap,
            }}
          >
            <BubbleRow row={r} kind={id} index={i} />
          </View>
        ))}
      </View>
    </DemoFrame>
  )
}
function MarkerExample({ id }: { id: keyof typeof fixtures.markers }) {
  const p = V.usePalette(),
    [notice, say] = useState(""),
    target = useRef<View>(null),
    scroll = useArticleAnchor()
  const rows: MarkerFixture[] = fixtures.markers[id]
  return (
    <DemoFrame width={384}>
      <View
        ref={target}
        collapsable={false}
        style={{
          gap: id === "marker-border" ? 12 : id === "marker-icon" ? 48 : 32,
          paddingVertical: 48,
        }}
      >
        {rows.map((r, i) => {
          const line = (
            <View style={{ height: 1, backgroundColor: p.border, flex: 1 }} />
          )
          const icon =
            r.icon === "Spinner" ? (
              <V.Spinner />
            ) : r.icon ? (
              <Glyph
                name={
                  (
                    {
                      Search: "MagnifyingGlass",
                      RotateCcw: "ArrowCounterClockwise",
                      BookOpenCheck: "BookOpenText",
                    } as Record<string, string>
                  )[r.icon] ?? r.icon
                }
                size={16}
                color={p["muted-foreground"]}
              />
            ) : null
          const body = (
            <View
              style={{
                flexDirection: r.vertical ? "column" : "row",
                alignItems: "center",
                gap: 8,
                borderBottomWidth: r.variant === "border" ? 1 : 0,
                borderColor: p.border,
                paddingBottom: r.variant === "border" ? 8 : 0,
              }}
            >
              {r.variant === "separator" && line}
              {icon}
              {id === "marker-shimmer" ? (
                <V.ShimmerText>{r.text}</V.ShimmerText>
              ) : (
                <V.Text
                  type="body-sm"
                  style={{
                    color: p["muted-foreground"],
                    textDecorationLine:
                      id === "marker-link-button" && !i ? "underline" : "none",
                  }}
                >
                  {r.text}
                </V.Text>
              )}
              {r.variant === "separator" && line}
            </View>
          )
          return id === "marker-link-button" ? (
            <V.Action
              key={r.text}
              accessibilityLabel={r.text}
              accessibilityRole={i ? "button" : "link"}
              onPress={() =>
                i
                  ? say("You clicked the revert button")
                  : scroll(target.current)
              }
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 0,
                paddingVertical: 0,
                minHeight: 22,
              }}
            >
              {body}
            </V.Action>
          ) : (
            <React.Fragment key={r.text}>{body}</React.Fragment>
          )
        })}
        <Notice message={notice} clear={() => say("")} />
      </View>
    </DemoFrame>
  )
}
function FileRow({
  file,
  size = 0,
  remove,
  trigger = false,
  trailingAction,
}: {
  file: FileFixture
  size?: number
  remove?: () => void
  trigger?: boolean
  trailingAction?: React.ReactNode
}) {
  const p = V.usePalette(),
    [state, update] = useState(file.state),
    [modal, show] = useState(false),
    [copied, copy] = useState(false),
    anchor = useRef<View>(null)
  useEffect(() => {
    if (file.state !== "error" || state !== "uploading") return
    const timer = setTimeout(() => update("done"), 1200)
    return () => clearTimeout(timer)
  }, [file.state, state])
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => copy(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  const edge = [40, 32, 28][size],
    pad = [8, 6, 4][size]
  const detail =
    state === file.state
      ? (file.description ?? file.meta)
      : state === "done"
        ? "Uploaded"
        : "Retrying upload…"
  const icon =
    state === "done"
      ? "Check"
      : state === "error"
        ? "FileX"
        : state === "idle"
          ? "Clock"
          : (file.icon?.replace(/Icon$/, "") ?? "FileText")
  const core = (
    <>
      <View
        style={{
          width: edge,
          height: edge,
          borderRadius: radii.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: state === "error" ? p.destructive + "1a" : p.muted,
          overflow: "hidden",
        }}
      >
        {file.src ? (
          <AttachmentImage
            source={photos[file.name]}
            label={file.alt}
            dimmed={!!state && state !== "idle" && state !== "done"}
            style={{ width: edge, height: edge }}
          />
        ) : state === "uploading" ? (
          <V.Spinner />
        ) : (
          <Glyph
            name={icon}
            size={size === 2 ? 14 : 16}
            color={state === "error" ? p.destructive : p.foreground}
          />
        )}
      </View>
      <View style={{ flexGrow: 1, flexShrink: 1, gap: 2 }}>
        {state === "processing" || state === "uploading" ? (
          <V.ShimmerText
            color={p.foreground}
            type="label"
            fontSize={size ? 12 : 14}
          >
            {file.name}
          </V.ShimmerText>
        ) : (
          <V.Text
            type="label"
            numberOfLines={1}
            style={{ fontSize: size ? 12 : 14 }}
          >
            {file.name}
          </V.Text>
        )}
        {!!detail && (
          <V.Text
            type="caption"
            accessibilityLiveRegion="polite"
            style={{
              color: state === "error" ? p.destructive : p["muted-foreground"],
            }}
          >
            {detail}
          </V.Text>
        )}
      </View>
    </>
  )
  return (
    <V.Card
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: [8, 10, 6][size],
        padding: pad,
        minHeight: edge + 2 * pad,
        borderStyle: state === "idle" ? "dashed" : "solid",
        borderColor: state === "error" ? p.destructive + "4d" : p.border,
      }}
    >
      {trigger ? (
        <V.Action
          ref={anchor}
          accessibilityLabel={"Preview " + file.name}
          onPress={() => show(true)}
          style={{
            flex: 1,
            paddingHorizontal: 0,
            paddingVertical: 0,
            minHeight: 0,
          }}
        >
          {core}
        </V.Action>
      ) : (
        core
      )}
      {state === "error" && (
        <TinyAction
          label="Retry upload"
          icon="ArrowClockwise"
          action={() => update("uploading")}
        />
      )}
      {trigger && (
        <TinyAction
          label={copied ? "Link copied" : "Copy link"}
          icon={copied ? "Check" : "Copy"}
          action={() => {
            Clipboard.setString(researchAttachmentLink)
            copy(true)
          }}
        />
      )}
      {remove && (
        <TinyAction
          icon="X"
          label={
            state === "uploading" ? "Cancel upload" : "Remove " + file.name
          }
          action={remove}
        />
      )}
      {trailingAction}
      {modal && (
        <ResearchSummaryPreview
          returnFocus={anchor}
          onDismiss={() => show(false)}
        />
      )}
    </V.Card>
  )
}
const sizes: FileFixture[] = [
  { name: "Default attachment", meta: "PDF · 2.4 MB" },
  { name: "Small attachment", meta: "PDF · 2.4 MB" },
  { name: "Extra small attachment" },
]
function ImageAttachment({
  file: f,
  remove,
}: {
  file: FileFixture
  remove: () => void
}) {
  const p = V.usePalette(),
    [open, show] = useState(false),
    anchor = useRef<View>(null)
  return (
    <V.Card style={{ width: 120, gap: 6, padding: 8 }}>
      <V.Action
        accessibilityLabel={"Open " + f.name}
        ref={anchor}
        onPress={() => show(true)}
        style={{
          paddingHorizontal: 0,
          paddingVertical: 0,
          flexDirection: "column",
          alignItems: "stretch",
          gap: 4,
        }}
      >
        <AttachmentPhoto
          source={photos[f.name]}
          dimmed={!!f.state && f.state !== "idle" && f.state !== "done"}
        />
        <V.Text type="label" numberOfLines={1}>
          {f.name}
        </V.Text>
        <V.Text type="caption" style={{ color: p["muted-foreground"] }}>
          {f.meta}
        </V.Text>
      </V.Action>
      <View style={{ position: "absolute", top: 12, right: 12 }}>
        <TinyAction
          label={"Remove " + f.name}
          icon="X"
          size={24}
          action={remove}
        />
      </View>
      {open && (
        <V.Overlay
          placement="dialog"
          returnFocus={anchor}
          trapFocus
          preferredWidth={576}
          onDismiss={() => show(false)}
        >
          <View style={{ padding: 16, gap: 12 }}>
            <V.Text type="label-strong">{f.name}</V.Text>
            <AttachmentPhoto
              expanded
              source={photos[f.name]}
              label={f.alt ?? f.name}
            />
            <V.Button variant="outline" onClick={() => show(false)}>
              Close
            </V.Button>
          </View>
        </V.Overlay>
      )}
    </V.Card>
  )
}
function FileExample({
  id,
}: {
  id:
    | keyof typeof fixtures.attachments
    | "attachment-sizes"
    | "attachment-trigger"
}) {
  const [hidden, hide] = useState<string[]>([])
  const rows: FileFixture[] =
    id === "attachment-sizes"
      ? sizes
      : id === "attachment-trigger"
        ? [
            {
              name: "research-summary.pdf",
              description: "Open preview dialog",
              icon: "FileMagnifyingGlass",
            },
          ]
        : fixtures.attachments[id]
  const gallery = id === "attachment-image" || id === "attachment-group"
  const body = rows
    .filter((f) => !hidden.includes(f.name))
    .map((f, i) => {
      const remove = () => hide((old) => [...old, f.name])
      if (id === "attachment-image")
        return <ImageAttachment key={f.name} file={f} remove={remove} />
      return (
        <View key={f.name} style={gallery ? { width: 256 } : undefined}>
          <FileRow
            file={f}
            trigger={id === "attachment-trigger"}
            size={id === "attachment-sizes" ? i : 0}
            remove={id === "attachment-sizes" ? undefined : remove}
          />
        </View>
      )
    })
  return (
    <DemoFrame width={384}>
      <View
        style={{ paddingVertical: 48, gap: id === "attachment-sizes" ? 12 : 8 }}
      >
        {gallery ? (
          <V.ScrollFadeView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled
            contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
          >
            {body}
          </V.ScrollFadeView>
        ) : (
          body
        )}
      </View>
    </DemoFrame>
  )
}
async function saveSalesReport() {
  const { uri } = Image.resolveAssetSource(
    require("./assets/sales-dashboard.pdf")
  )
  if (Platform.OS === "macos")
    await NativeModules.VegaCatalogExport.saveFile(uri)
  else await Share.share({ url: uri, title: "sales-dashboard.pdf" })
}
function MessageExample({ id }: { id: keyof typeof fixtures.messages }) {
  const rows: MessageFixture[] = fixtures.messages[id]
  const p = V.usePalette(),
    [feedback, vote] = useState(""),
    [sent, retry] = useState(false),
    [copied, copy] = useState(false),
    [error, report] = useState("")
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => copy(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <DemoFrame width={384}>
      <View
        style={{ paddingVertical: 48, gap: id === "message-group" ? 8 : 32 }}
      >
        {rows.map((r, i) => (
          <View
            key={i}
            style={{
              flexDirection: r.end ? "row-reverse" : "row",
              alignItems: "flex-end",
              gap: 8,
            }}
          >
            {r.reserve && (
              <View style={{ width: 32 }}>
                {r.avatar && (
                  <V.Avatar>
                    <V.AvatarImage src={avatars[r.avatar]} alt="Avatar" />
                    <V.AvatarFallback>A</V.AvatarFallback>
                  </V.Avatar>
                )}
              </View>
            )}
            <View
              style={{
                flex: 1,
                alignItems: r.end ? "flex-end" : "flex-start",
                gap: 10,
              }}
            >
              {!!r.header && <Hint>{r.header}</Hint>}
              {!!r.image && (
                <V.Card style={{ width: 96, padding: 8 }}>
                  <AttachmentPhoto
                    source={photos["workspace.png"]}
                    label={r.image}
                  />
                </V.Card>
              )}
              {r.bubbles.map((b, j) => (
                <BubbleRow
                  key={j}
                  row={{ ...b, end: r.end || b.end }}
                  index={j}
                  kind={id}
                />
              ))}
              {id === "message-actions" ? (
                <View
                  style={{
                    flexDirection: "row",
                    paddingHorizontal: 12,
                    gap: i === 0 ? 0 : 8,
                    alignItems: "center",
                  }}
                >
                  {i === 0 ? (
                    <>
                      <TinyAction
                        size={38}
                        icon={copied ? "Check" : "Copy"}
                        label="Copy"
                        action={() => {
                          Clipboard.setString(r.bubbles[0].text)
                          copy(true)
                        }}
                      />
                      {["Like", "Dislike"].map((label, k) => (
                        <TinyAction
                          key={label}
                          size={38}
                          icon={k ? "ThumbsDown" : "ThumbsUp"}
                          label={label}
                          selected={feedback === label}
                          action={() => vote(feedback === label ? "" : label)}
                        />
                      ))}
                    </>
                  ) : (
                    <>
                      <V.Text
                        type="caption"
                        style={{
                          color: sent ? p["muted-foreground"] : p.destructive,
                        }}
                      >
                        {sent ? "Sent" : "Failed to send"}
                      </V.Text>
                      {!sent && (
                        <TinyAction
                          icon="ArrowClockwise"
                          label="Retry"
                          action={() => retry(true)}
                        />
                      )}
                    </>
                  )}
                </View>
              ) : (
                !!r.footer && <Hint>{r.footer}</Hint>
              )}
              {!!r.file && (
                <View
                  style={{
                    alignSelf: "flex-start",
                    maxWidth: "100%",
                  }}
                >
                  <FileRow
                    file={{ name: r.file, meta: "PDF · 65 KB" }}
                    trailingAction={
                      <TinyAction
                        label="Download"
                        icon="Download"
                        size={32}
                        framed
                        action={() => {
                          void saveSalesReport().catch(() =>
                            report(
                              "Couldn’t export sales-dashboard.pdf. Try again."
                            )
                          )
                        }}
                      />
                    }
                  />
                </View>
              )}
            </View>
          </View>
        ))}
        <Notice message={error} clear={() => report("")} />
      </View>
    </DemoFrame>
  )
}

export const threadExamples = {
  "bubble-variants": () => <BubbleExample id="bubble-variants" />,
  "bubble-alignment": () => <BubbleExample id="bubble-alignment" />,
  "bubble-group-demo": () => <BubbleExample id="bubble-group-demo" />,
  "bubble-link-button": () => <BubbleExample id="bubble-link-button" />,
  "bubble-reactions": () => <BubbleExample id="bubble-reactions" />,
  "bubble-collapsible": () => <BubbleExample id="bubble-collapsible" />,
  "bubble-tooltip": () => <BubbleExample id="bubble-tooltip" />,
  "bubble-popover": () => <BubbleExample id="bubble-popover" />,
  "marker-variants": () => <MarkerExample id="marker-variants" />,
  "marker-status": () => <MarkerExample id="marker-status" />,
  "marker-shimmer": () => <MarkerExample id="marker-shimmer" />,
  "marker-separator": () => <MarkerExample id="marker-separator" />,
  "marker-border": () => <MarkerExample id="marker-border" />,
  "marker-icon": () => <MarkerExample id="marker-icon" />,
  "marker-link-button": () => <MarkerExample id="marker-link-button" />,
  "attachment-image": () => <FileExample id="attachment-image" />,
  "attachment-states": () => <FileExample id="attachment-states" />,
  "attachment-group": () => <FileExample id="attachment-group" />,
  "message-avatar": () => <MessageExample id="message-avatar" />,
  "message-group": () => <MessageExample id="message-group" />,
  "message-header-footer": () => <MessageExample id="message-header-footer" />,
  "message-actions": () => <MessageExample id="message-actions" />,
  "message-attachment": () => <MessageExample id="message-attachment" />,
  "attachment-sizes": () => <FileExample id="attachment-sizes" />,
  "attachment-trigger": () => <FileExample id="attachment-trigger" />,
}
