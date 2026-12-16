import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { Animated, Easing, useWindowDimensions, View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { DemoFrame, Hint } from "./layout"
import { DemoMenuItems } from "./menu-items"
import fixture from "./scroller-fixtures.json"

type Kind = keyof typeof fixture
type Entry = {
  id: string
  role?: string
  text: string
  sender?: string
  type?: string
  scrollAnchor?: boolean
}
const presets = [
  { value: "fade", label: "Fade" },
  { value: "slide-up", label: "Slide Up" },
  { value: "slide-side", label: "Slide Side" },
  { value: "pop", label: "Pop" },
  { value: "spring-bounce", label: "Spring Bounce" },
  { value: "blur-fade", label: "Blur Fade" },
  { value: "scale-fade", label: "Scale Fade" },
]
const placeOptions = ["start", "end", "last-anchor"].map((value) => ({
  value,
  label: value,
}))
function TranscriptRow({
  item,
  preset,
  animate,
}: {
  item: Entry
  preset: string
  animate: boolean
}) {
  const p = V.usePalette()
  const reduced = V.useReducedMotion()
  const entry = useRef({ animate: animate && !reduced, preset })
  const [phase] = useState(
    () => new Animated.Value(entry.current.animate ? 0 : 1)
  )
  useLayoutEffect(() => {
    if (reduced) {
      entry.current.animate = false
      phase.setValue(1)
      return
    }
    if (!entry.current.animate) return
    const name = entry.current.preset
    const config = {
      toValue: 1,
      useNativeDriver: V.nativeMotionDriver && name !== "blur-fade",
      isInteraction: false,
    }
    const run =
      name === "pop" || name === "spring-bounce"
        ? Animated.spring(phase, {
            ...config,
            stiffness: name === "pop" ? 500 : 520,
            damping: name === "pop" ? 34 : 30,
            mass: 0.7,
          })
        : Animated.timing(phase, {
            ...config,
            duration:
              name === "fade"
                ? 220
                : name === "scale-fade"
                  ? 240
                  : name === "slide-up"
                    ? 260
                    : 280,
            easing:
              name === "slide-up" || name === "slide-side"
                ? Easing.bezier(0.16, 1, 0.3, 1)
                : Easing.bezier(0, 0, 0.58, 1),
          })
    run.start()
    return () => run.stop()
  }, [phase, reduced])
  if (item.type === "event") return <V.Marker>{item.text}</V.Marker>
  const outgoing = item.sender ? item.sender === "Grace" : item.role === "user"
  const variant = outgoing
    ? "muted"
    : item.sender && item.role !== "assistant"
      ? "tinted"
      : "ghost"
  const name = entry.current.preset
  const blur = name === "blur-fade" && entry.current.animate
  const part = (n: number) =>
    phase.interpolate({ inputRange: [0, 1], outputRange: [n, 0] })
  return (
    <V.MessageEntrySurface
      blur={blur ? phase : undefined}
      style={{
        gap: 4,
        opacity: phase,
        transformOrigin: name === "pop" ? "right bottom" : "center",
        transform: [
          {
            translateY: part(
              name === "slide-up"
                ? 10
                : name === "spring-bounce"
                  ? 12
                  : name === "pop" || name === "blur-fade"
                    ? 6
                    : 0
            ),
          },
          { translateX: part(name === "slide-side" ? 18 : 0) },
          {
            scale: phase.interpolate({
              inputRange: [0, 1],
              outputRange: [
                name === "pop"
                  ? 0.94
                  : name === "spring-bounce"
                    ? 0.96
                    : name === "scale-fade"
                      ? 0.98
                      : 1,
                1,
              ],
            }),
          },
        ],
      }}
    >
      {item.sender && !outgoing && (
        <V.Text type="caption" style={{ color: p["muted-foreground"] }}>
          {item.sender}
        </V.Text>
      )}
      <V.Bubble outgoing={outgoing} variant={variant}>
        <View style={{ gap: 8 }}>
          {item.text.split(/\n\s*\n/).map((paragraph, i) => (
            <V.Text key={i} type="body-sm" style={{ lineHeight: 23 }}>
              {paragraph}
            </V.Text>
          ))}
        </View>
      </V.Bubble>
    </V.MessageEntrySurface>
  )
}
function Reset({
  label,
  disabled,
  reset,
}: {
  label: string
  disabled: boolean
  reset: () => void
}) {
  return (
    <V.Action
      framed
      accessibilityLabel={label}
      disabled={disabled}
      onPress={reset}
      style={{
        width: 38,
        minHeight: 38,
        paddingHorizontal: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Glyph name="ArrowClockwise" />
    </V.Action>
  )
}
function Outline({
  items,
  active,
  scrollTo,
}: {
  items: Entry[]
  active?: string
  scrollTo: (id: string) => void
}) {
  const p = V.usePalette()
  return (
    <V.HoverCard>
      <V.HoverCardTrigger
        aria-label="Open transcript outline"
        style={{
          width: 36,
          padding: 0,
          minHeight: 36,
          justifyContent: "center",
        }}
      >
        <View style={{ gap: 4 }}>
          {items.map((item) => (
            <View
              key={item.id}
              style={{
                width: 16,
                height: 2,
                borderRadius: 1,
                backgroundColor:
                  item.id === active
                    ? p.foreground
                    : p["muted-foreground"] + "66",
              }}
            />
          ))}
        </View>
      </V.HoverCardTrigger>
      <V.HoverCardContent side="left">
        <View style={{ gap: 4 }}>
          {items.map((item) => (
            <V.Action
              key={item.id}
              accessibilityLabel={item.text}
              active={item.id === active}
              accessibilityState={{ selected: item.id === active }}
              onPress={() => scrollTo(item.id)}
              style={{
                minHeight: 28,
                paddingVertical: 5,
                paddingHorizontal: 8,
              }}
            >
              <V.Text numberOfLines={1} accessible={false} type="body-sm">
                {trimmed(item.text)}
              </V.Text>
            </V.Action>
          ))}
        </View>
      </V.HoverCardContent>
    </V.HoverCard>
  )
}
function trimmed(text: string) {
  return text.length > 42 ? text.slice(0, 39) + "..." : text
}
function TranscriptCard({
  kind,
  headerAction,
  body,
  footer,
  outline,
}: {
  kind: Kind
  headerAction?: React.ReactNode
  body: React.ReactNode
  footer?: React.ReactNode
  outline?: React.ReactNode
}) {
  const p = V.usePalette(),
    { width } = useWindowDimensions(),
    meta = fixture[kind]
  const tightFooter =
    kind === "anchoring" || kind === "streaming" || kind === "previous-context"
  return (
    <DemoFrame width={384} gap={16}>
      <View style={{ width: "100%" }}>
        <V.Card style={{ height: 560, padding: 0, gap: 0, overflow: "hidden" }}>
          <View
            style={{
              padding: 24,
              gap: 8,
              borderBottomWidth: 1,
              borderColor: p.border,
              flexDirection: "row",
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <V.Text type="label" style={{ fontSize: 16, lineHeight: 24 }}>
                {meta.title}
              </V.Text>
              <Hint>{meta.description}</Hint>
            </View>
            {headerAction}
          </View>
          <View style={{ flex: 1, minHeight: 0 }}>{body}</View>
          {footer && (
            <View
              style={{
                padding: 24,
                paddingTop: tightFooter ? 0 : 16,
                borderColor: p.border,
                borderTopWidth: tightFooter ? 0 : 1,
              }}
            >
              {footer}
            </View>
          )}
        </V.Card>
        {outline && (
          <View
            style={
              width >= 640
                ? { position: "absolute", right: -44, top: 262 }
                : { alignSelf: "center", marginTop: 8 }
            }
          >
            {outline}
          </View>
        )}
      </View>
      <V.Text
        type="caption"
        style={{
          color: p["muted-foreground"],
          textAlign: "center",
          alignSelf: "center",
          maxWidth: kind === "anchoring" ? 320 : 384,
        }}
      >
        {meta.note}
      </V.Text>
    </DemoFrame>
  )
}
function EmptyThread({ kind }: { kind: Kind }) {
  const meta = fixture[kind]
  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      <V.Empty>
        <V.EmptyHeader>
          <V.EmptyMedia variant="icon">
            <Glyph name="ChatCircleDots" size={24} />
          </V.EmptyMedia>
          <V.EmptyTitle>{meta.emptyTitle}</V.EmptyTitle>
          <V.EmptyDescription>{meta.emptyDescription}</V.EmptyDescription>
        </V.EmptyHeader>
      </V.Empty>
    </View>
  )
}
const streamingKinds = new Set<Kind>([
  "previous-context",
  "animation",
  "streaming",
])
function useTranscript(kind: Kind) {
  const entries: Entry[] = fixture[kind].messages
  const initial =
    kind === "previous-context"
      ? 2
      : kind === "group-chat"
        ? 3
        : kind === "anchoring" || streamingKinds.has(kind)
          ? 0
          : entries.length
  const [count, setCount] = useState(initial),
    [partial, setPartial] = useState<string | null>(null),
    [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    isSending = useRef(false)
  useEffect(() => () => clearTimeout(timer.current), [])
  function reset() {
    clearTimeout(timer.current)
    isSending.current = false
    setBusy(false)
    setPartial(null)
    setCount(initial)
  }
  function send() {
    if (isSending.current || count >= entries.length) return
    setCount(count + 1)
    const reply = entries[count + 1]
    if (!streamingKinds.has(kind) || !reply) return
    isSending.current = true
    setBusy(true)
    timer.current = setTimeout(() => {
      const tokens = reply.text.match(/\S+\s*/g) ?? [],
        timing = kind === "streaming" ? 20 : 15
      let n = 0
      function tick() {
        n++
        setPartial(tokens.slice(0, n).join(""))
        if (n < tokens.length) {
          timer.current = setTimeout(tick, timing)
          return
        }
        setCount(count + 2)
        setPartial(null)
        setBusy(false)
        isSending.current = false
      }
      tick()
    }, 1000)
  }
  const items = entries.slice(0, count)
  if (partial !== null && entries[count])
    items.push({ ...entries[count], text: partial })
  const next = streamingKinds.has(kind)
    ? entries.slice(count).find((item) => item.role === "user")
    : entries[count]
  return { entries, initial, items, next, busy, send, reset }
}
function SendButton({
  send,
  disabled,
  small = false,
  label = "Send Message",
}: {
  send: () => void
  disabled: boolean
  small?: boolean
  label?: string
}) {
  return (
    <V.Button
      size={small ? "icon-sm" : "icon"}
      aria-label={label}
      disabled={disabled}
      onClick={send}
    >
      <V.Icon name="arrow-up" />
    </V.Button>
  )
}
function Composer({
  next,
  kind,
  busy,
  send,
  peek,
  setPeek,
}: {
  next?: Entry
  kind: Kind
  busy: boolean
  send: () => void
  peek: number
  setPeek: (n: number) => void
}) {
  const p = V.usePalette()
  return (
    <View
      style={{
        borderWidth: 1,
        borderRadius: radii.md,
        borderColor: p.input,
        padding: 10,
        backgroundColor: p.foreground + "08",
        gap: 4,
      }}
    >
      <View style={{ height: 48 }}>
        <V.Text
          numberOfLines={2}
          type="body-sm"
          style={{
            lineHeight: 20,
            color: next ? p.foreground : p["muted-foreground"],
            opacity: busy ? 0.6 : 1,
          }}
        >
          {next?.text ??
            "No messages queued. Reset the " +
              (kind === "streaming" ? "stream." : "context.")}
        </V.Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            aria-label="Add files"
            style={{
              minHeight: 32,
              width: 32,
              paddingHorizontal: 0,
              paddingVertical: 0,
              justifyContent: "center",
            }}
          >
            <Glyph name="Plus" size={16} />
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent side="top" align="start" width={176}>
            <DemoMenuItems
              items={[
                ["Add Photos & Files", "Paperclip"],
                ["Create Image", "Image"],
                ["Deep Research", "Binoculars"],
                ["Web Search", "Globe"],
              ].map(([label, icon], i) => ({
                label,
                value: label,
                group: i ? "#actions" : undefined,
                icon: <Glyph name={icon} size={16} />,
              }))}
            />
          </V.DropdownMenuContent>
        </V.DropdownMenu>
        {kind === "previous-context" && (
          <View
            style={{
              width: 112,
              alignItems: "center",
              flexDirection: "row",
              gap: 8,
            }}
          >
            <V.Text type="caption">{peek}px</V.Text>
            <View style={{ flex: 1 }}>
              <V.Slider
                aria-label="Previous context peek"
                min={64}
                max={128}
                step={1}
                value={peek}
                disabled={busy}
                onValueChange={setPeek}
              />
            </View>
          </View>
        )}
        <View style={{ flex: 1 }} />
        <SendButton label="Send" small send={send} disabled={busy || !next} />
      </View>
    </View>
  )
}
function TranscriptExample({ kind }: { kind: Kind }) {
  const t = useTranscript(kind),
    meta = fixture[kind],
    p = V.usePalette()
  const [role, setRole] = useState("user"),
    [preset, setPreset] = useState("fade"),
    [peek, setPeek] = useState(64),
    [position, setPosition] = useState("last-anchor")
  const [loaded, load] = useState(false),
    [notice, notify] = useState(false),
    [revision, revise] = useState(0)
  const [scrollState, track] = useState<V.MessageScrollerState>({
    canScrollUp: false,
    canScrollDown: false,
  })
  const controller = useRef<V.MessageScrollerHandle>(null)
  const history = kind === "load-history",
    group = kind === "group-chat",
    anchors = kind === "anchoring",
    animated = kind === "animation"
  const items = history && !loaded ? t.entries.slice(-5) : t.items,
    userMessages = t.entries.filter((item) => item.role === "user")
  function reset() {
    t.reset()
    setPeek(64)
    load(false)
    notify(false)
    revise((v) => v + 1)
  }
  const row = items.map((item, i) => ({
    id: item.id,
    anchor: group
      ? item.scrollAnchor
      : history
        ? false
        : item.role === (anchors ? role : "user"),
    content: (
      <TranscriptRow
        item={item}
        preset={animated ? preset : "slide-up"}
        animate={
          !!item.role &&
          item.role === "user" &&
          i >= t.initial &&
          (anchors || streamingKinds.has(kind))
        }
      />
    ),
  }))
  if (history)
    row.push({
      id: "end",
      anchor: false,
      content: <V.Marker>End of Conversation</V.Marker>,
    })
  function jump(id: string) {
    controller.current?.scrollToMessage(id)
  }
  let header: React.ReactNode, footer: React.ReactNode, outline: React.ReactNode
  const spread = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
  }
  if (kind === "commands") {
    header = (
      <V.DropdownMenu>
        <V.DropdownMenuTrigger>Jump to...</V.DropdownMenuTrigger>
        <V.DropdownMenuContent align="end" width={256}>
          <V.DropdownMenuLabel>Conversations</V.DropdownMenuLabel>
          <DemoMenuItems
            items={userMessages.map((item) => ({
              value: item.id,
              label: trimmed(item.text),
              onSelect: () => jump(item.id),
            }))}
          />
        </V.DropdownMenuContent>
      </V.DropdownMenu>
    )
  } else if (kind === "visibility") {
    outline = (
      <Outline
        items={userMessages}
        active={scrollState.currentAnchorId}
        scrollTo={jump}
      />
    )
  } else if (kind === "scrollable") {
    const { canScrollUp: up, canScrollDown: down } = scrollState
    const status =
      up && down
        ? "You can scroll both ways."
        : down
          ? "You are at the top. You can only scroll down."
          : up
            ? "You are at the bottom. You can only scroll up."
            : "All messages fit in the viewport."
    footer = (
      <V.Text
        type="body-sm"
        style={{ color: p["muted-foreground"], textAlign: "center" }}
      >
        {status}
      </V.Text>
    )
  } else if (kind === "opening-position") {
    footer = (
      <V.Tabs
        value={position}
        onValueChange={(value) => {
          setPosition(value)
          revise((v) => v + 1)
        }}
      >
        <V.TabsList aria-label="Opening position" stretch>
          {placeOptions.map((item) => (
            <V.TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </V.TabsTrigger>
          ))}
        </V.TabsList>
      </V.Tabs>
    )
  } else if (history || group) {
    header = (
      <Reset
        label={history ? "Reset loaded messages" : "Reset conversation"}
        disabled={history ? !loaded : t.items.length === 3}
        reset={reset}
      />
    )
    const complete = t.items.length === t.entries.length,
      label = history
        ? loaded
          ? "History Loaded"
          : "Load History"
        : t.items.length === 3
          ? "Add Rocky"
          : "Send Message as Rocky"
    footer = (
      <View style={{ gap: 8, alignItems: "center" }}>
        <V.Button
          style={{ alignSelf: "stretch" }}
          disabled={history ? loaded : complete}
          onClick={
            history
              ? () => {
                  load(true)
                  notify(true)
                }
              : t.send
          }
        >
          {label}
        </V.Button>
        <V.Text
          type="caption"
          style={{ textAlign: "center", color: p["muted-foreground"] }}
        >
          {history
            ? "Restore earlier messages while keeping your place."
            : t.items.length === 3
              ? "This will create a marker and make it the anchor"
              : "Now send Rocky's reply into the conversation"}
        </V.Text>
      </View>
    )
  } else {
    const resetLabel = anchors
      ? "Reset anchored turns"
      : animated
        ? "Reset animated messages"
        : kind === "streaming"
          ? "Reset stream"
          : "Reset context example"
    header = (
      <Reset
        label={resetLabel}
        disabled={t.busy || (!t.items.length && kind !== "previous-context")}
        reset={reset}
      />
    )
    if (anchors)
      footer = (
        <View style={spread}>
          <View style={{ flexDirection: "row" }}>
            {["user", "assistant"].map((value) => (
              <V.Action
                key={value}
                active={role === value}
                accessibilityLabel={"Anchor " + value + " messages"}
                accessibilityState={{ selected: role === value }}
                onPress={() => {
                  if (role !== value) {
                    setRole(value)
                    reset()
                  }
                }}
              >
                {value === "user" ? "User" : "Assistant"}
              </V.Action>
            ))}
          </View>
          <SendButton disabled={!t.next} send={t.send} />
        </View>
      )
    else if (animated)
      footer = (
        <View style={spread}>
          <View style={{ width: 146 }}>
            <V.Select value={preset} onValueChange={setPreset}>
              <V.SelectTrigger aria-label="Animation preset">
                <V.SelectValue />
              </V.SelectTrigger>
              <V.SelectContent width={170}>
                {presets.map((option) => (
                  <V.SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </V.SelectItem>
                ))}
              </V.SelectContent>
            </V.Select>
          </View>
          <SendButton disabled={!t.next || t.busy} send={t.send} />
        </View>
      )
    else
      footer = (
        <Composer
          kind={kind}
          next={t.next}
          busy={t.busy}
          send={t.send}
          peek={peek}
          setPeek={setPeek}
        />
      )
  }
  return (
    <>
      <TranscriptCard
        kind={kind}
        headerAction={header}
        footer={footer}
        outline={outline}
        body={
          !items.length && meta.emptyTitle ? (
            <EmptyThread kind={kind} />
          ) : (
            <V.MessageScroller
              key={revision}
              fill
              items={row}
              controllerRef={controller}
              initialPosition={
                kind === "opening-position"
                  ? (position as "start" | "end" | "last-anchor")
                  : kind === "scrollable"
                    ? "start"
                    : "end"
              }
              busy={t.busy}
              autoScroll={kind === "streaming"}
              scrollMargin={
                kind === "previous-context"
                  ? 24
                  : kind === "visibility"
                    ? 12
                    : 0
              }
              previousItemPeek={peek}
              onStateChange={track}
              contentStyle={{ gap: kind === "scrollable" ? 16 : 32 }}
            />
          )
        }
      />
      {notice && (
        <V.Toast
          floating
          message={{
            id: "history",
            title: "History loaded",
            description: "Scroll up to see earlier messages.",
          }}
          onDismiss={() => notify(false)}
        />
      )}
    </>
  )
}
export const scrollerExamples = {
  "message-scroller-anchoring": () => <TranscriptExample kind="anchoring" />,
  "message-scroller-group-chat": () => <TranscriptExample kind="group-chat" />,
  "message-scroller-previous-context": () => (
    <TranscriptExample kind="previous-context" />
  ),
  "message-scroller-streaming": () => <TranscriptExample kind="streaming" />,
  "message-scroller-opening-position": () => (
    <TranscriptExample kind="opening-position" />
  ),
  "message-scroller-load-history": () => (
    <TranscriptExample kind="load-history" />
  ),
  "message-scroller-animation": () => <TranscriptExample kind="animation" />,
  "message-scroller-commands": () => <TranscriptExample kind="commands" />,
  "message-scroller-visibility": () => <TranscriptExample kind="visibility" />,
  "message-scroller-scrollable": () => <TranscriptExample kind="scrollable" />,
}
