import React, { useEffect, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  Clipboard,
  Easing,
  Platform,
  useWindowDimensions,
  View,
} from "react-native"

import { CopyGlyph } from "../article-code"
import { exportText } from "../galleries/export-text"
import fixtures from "./code-fixtures.json"
import { DemoFrame, DemoIcon, Hint } from "./layout"

type Sample = {
  code: string
  title?: string
  language?: string
  lineNumbers?: boolean
  startLine?: number
  tokens?: (string | null)[][][]
  highlights?: number[]
  diff?: boolean
  copy?: boolean
  copyText?: string
  wrap?: boolean
  small?: boolean
  destructive?: boolean
  before?: string
  after?: string
}
type ExampleName = keyof typeof fixtures
function Paragraph({ children }: { children: string }) {
  const p = V.usePalette()
  return (
    <V.Text type="body-sm" style={{ lineHeight: 22 }}>
      {children.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") ? (
          <V.Text
            key={i}
            type="metadata"
            style={{ fontSize: 13, backgroundColor: p.muted }}
          >
            {part.slice(1, -1)}
          </V.Text>
        ) : (
          part
        )
      )}
    </V.Text>
  )
}
const actionFade = Easing.bezier(0.4, 0, 0.2, 1)

function Tool({
  icon,
  label,
  press,
  disabled,
  selected,
  copied,
  floatingOpacity,
  onFocus,
  onBlur,
}: {
  icon: React.ComponentProps<typeof DemoIcon>["name"]
  label: string
  press: () => void
  disabled?: boolean
  copied?: boolean
  selected?: boolean
  floatingOpacity?: Animated.Value
  onFocus?: () => void
  onBlur?: () => void
}) {
  const p = V.usePalette()
  const glyph =
    copied === undefined ? (
      <DemoIcon name={icon} size={14} muted={!selected} />
    ) : (
      <CopyGlyph copied={copied} size={14} />
    )
  return (
    <V.Action
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      active={selected}
      onPress={press}
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        width: 26,
        minHeight: 26,
        paddingHorizontal: 0,
        paddingVertical: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {floatingOpacity ? (
        <Animated.View
          pointerEvents="none"
          style={{
            opacity: floatingOpacity,
            backgroundColor: p.background,
            borderColor: p.border,
            borderWidth: 1,
            borderRadius: 4,
            width: 26,
            height: 26,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {glyph}
        </Animated.View>
      ) : (
        glyph
      )}
    </V.Action>
  )
}
function CodePane({
  sample,
  kind,
  limit = sample.code.length,
}: {
  sample: Sample
  kind: ExampleName
  limit?: number
}) {
  const p = V.usePalette()
  const [wrap, setWrap] = useState(sample.wrap ?? false),
    [expanded, expand] = useState(false),
    [copied, mark] = useState(false),
    [error, report] = useState("")
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => mark(false), 1600)
    return () => clearTimeout(id)
  }, [copied])
  const floatingCopy = !!sample.copy && !sample.title
  const desktopHover = floatingCopy && Platform.OS === "macos"
  const [pointerInside, setPointerInside] = useState(false)
  const [copyFocused, setCopyFocused] = useState(false)
  const floatingOpacity = V.useMotionValue(
    Number(!desktopHover || pointerInside || copyFocused),
    V.motion.snap,
    actionFade
  )
  const diff = kind === "diff" || sample.diff,
    destructive = kind === "destructive" || sample.destructive
  const { fontScale } = useWindowDimensions()
  const fontSize = sample.small ? 12 : 14,
    lineHeight = fontSize * 1.625
  const surface = destructive || p === colors.light ? p.background : "#ffffff0b"
  const text = sample.code.slice(0, limit)
  const raw = text.split("\n")
  const copy = () => {
    const original =
      sample.copyText ??
      (sample.diff
        ? sample.code
            .split("\n")
            .map((line) => line.slice(1))
            .join("\n")
        : sample.code)
    // oxlint-disable-next-line no-control-regex -- Strip ANSI color codes before copying.
    Clipboard.setString(original.replace(/\u001b\[[\d;]*m/g, ""))
    mark(true)
  }
  const copyButton = sample.copy && (
    <Tool
      copied={copied}
      floatingOpacity={floatingCopy ? floatingOpacity : undefined}
      onFocus={desktopHover ? () => setCopyFocused(true) : undefined}
      onBlur={desktopHover ? () => setCopyFocused(false) : undefined}
      icon="Copy"
      label={copied ? "Copied" : "Copy code"}
      press={copy}
      disabled={limit < sample.code.length}
    />
  )
  const rows = (
    <View
      style={{
        minWidth: "100%",
        paddingTop:
          sample.title && kind !== "trace"
            ? sample.small
              ? 6
              : 8
            : sample.small
              ? 12
              : 16,
        paddingBottom: sample.small ? 12 : 16,
      }}
    >
      {raw.map((line, i) => {
        const marker = diff ? line[0] : "",
          content = diff ? line.slice(1) : line
        const tone = marker === "-" ? p.destructive : p["muted-foreground"]
        const tokens = sample.tokens?.[i],
          isComplete = limit >= sample.code.length || i < raw.length - 1
        return (
          <View
            key={i}
            style={{
              flexDirection: "row",
              height: wrap || fontScale !== 1 ? undefined : lineHeight,
              paddingHorizontal: sample.small ? 12 : 16,
              gap: 12,
              backgroundColor:
                marker === "-"
                  ? p.destructive + "1a"
                  : marker === "+" || sample.highlights?.includes(i)
                    ? p.muted
                    : "transparent",
            }}
          >
            {sample.lineNumbers && (
              <V.Text
                accessible={false}
                type="metadata"
                style={{
                  fontSize,
                  lineHeight,
                  minWidth: sample.startLine ? 35 : 24,
                  textAlign: "right",
                  color: p["muted-foreground"],
                }}
              >
                {(sample.startLine ?? 1) + i}
              </V.Text>
            )}
            {diff && (
              <V.Text
                accessible={false}
                type="metadata"
                style={{
                  fontSize,
                  lineHeight,
                  width: 9,
                  color: tone ?? p["muted-foreground"],
                }}
              >
                {marker ?? " "}
              </V.Text>
            )}
            <V.Text
              selectable
              type="metadata"
              style={{
                fontSize,
                lineHeight,
                flexShrink: wrap ? 1 : 0,
                color: destructive ? p.destructive : p.foreground,
              }}
            >
              {tokens && isComplete
                ? tokens.map(([value, light, dark], j) => (
                    <V.Text
                      key={j}
                      type="metadata"
                      style={{
                        fontSize,
                        color:
                          (p === colors.dark ? dark : light) ?? p.foreground,
                      }}
                    >
                      {value}
                    </V.Text>
                  ))
                : content || " "}
            </V.Text>
          </View>
        )
      })}
    </View>
  )
  const body = wrap ? (
    rows
  ) : (
    <V.ScrollFadeView
      horizontal
      nestedScrollEnabled
      contentContainerStyle={{ flexGrow: 1 }}
    >
      {rows}
    </V.ScrollFadeView>
  )
  const expandable = kind === "show-more" || kind === "show-more-scroll"
  const cap =
    kind === "height"
      ? 192
      : expandable
        ? expanded
          ? kind === "show-more-scroll"
            ? 384
            : undefined
          : 256
        : undefined
  return (
    <V.Card
      {...(desktopHover && {
        onMouseEnter: () => setPointerInside(true),
        onMouseLeave: () => setPointerInside(false),
      })}
      style={{
        padding: 0,
        gap: 0,
        backgroundColor: surface,
        borderColor: p.input,
        overflow: "hidden",
        ...(destructive && { borderColor: p.destructive + "55" }),
      }}
    >
      {sample.title && kind !== "trace" && (
        <View
          style={{
            flexDirection: "row",
            gap: 6,
            alignItems: "center",
            paddingTop: sample.small ? 12 : 16,
            paddingHorizontal: sample.small ? 12 : 16,
          }}
        >
          {sample.title === "Terminal" && <DemoIcon name="Terminal" muted />}
          {kind === "typeset" && <DemoIcon name="FileCode" muted />}
          <V.Text
            numberOfLines={1}
            type="label"
            style={{
              flex: 1,
              fontSize: sample.small ? 12 : 14,
              color: destructive ? p.destructive : p.foreground,
            }}
          >
            {sample.title}
          </V.Text>
          {kind === "actions" && (
            <>
              <Tool
                icon="ArrowUDownLeft"
                label="Wrap lines"
                selected={wrap}
                press={() => setWrap(!wrap)}
              />
              <Tool
                icon="Download"
                label="Download"
                press={() => {
                  void exportText(sample.code, "lint.log").catch(() =>
                    report("Couldn’t save the log. Try again.")
                  )
                }}
              />
            </>
          )}
          {copyButton}
        </View>
      )}
      {cap ? (
        <V.ScrollFadeView
          nestedScrollEnabled
          scrollEnabled={kind === "height" || expanded}
          style={{ maxHeight: cap }}
        >
          {body}
        </V.ScrollFadeView>
      ) : (
        body
      )}
      {!sample.title && copyButton && (
        <View
          style={{
            position: "absolute",
            right: sample.small ? 8 : 12,
            top: sample.small ? 8 : 12,
          }}
        >
          {copyButton}
        </View>
      )}
      {expandable && (
        <V.Action
          accessibilityState={{ expanded }}
          onPress={() => expand(!expanded)}
          style={{
            justifyContent: "center",
            borderTopWidth: 1,
            borderColor: p.border,
          }}
        >
          {expanded ? "Show less" : "Show more"}
        </V.Action>
      )}
      {!!error && <Hint>{error}</Hint>}
    </V.Card>
  )
}

function CodeExample({ id }: { id: ExampleName }) {
  const samples: Sample[] = fixtures[id]
  const [tab, setTab] = useState("0")
  const markdown = id === "markdown",
    stream = id === "streaming"
  const total = samples.reduce(
    (sum, s) =>
      sum + s.code.length + (s.before?.length ?? 0) + (s.after?.length ?? 0),
    0
  )
  const [length, reveal] = useState(total)
  useEffect(() => {
    if (length >= total) return
    const timer = setTimeout(
      () => reveal((count) => Math.min(count + 9, total)),
      35
    )
    return () => clearTimeout(timer)
  }, [length, total])
  const replay = (
    <V.Button
      aria-label="Replay"
      size="sm"
      variant="outline"
      disabled={length < total}
      onClick={() => reveal(0)}
      style={{ alignSelf: "flex-start" }}
    >
      Replay
    </V.Button>
  )
  if (id === "tabs")
    return (
      <DemoFrame width={448}>
        <V.Tabs value={tab} onValueChange={setTab}>
          <V.TabsList aria-label="Files">
            {samples.map((s, i) => (
              <V.TabsTrigger key={i} value={String(i)}>
                {s.title!.split("/").at(-1)!}
              </V.TabsTrigger>
            ))}
          </V.TabsList>
          <CodePane key={tab} kind={id} sample={samples[Number(tab)]} />
        </V.Tabs>
      </DemoFrame>
    )
  let offset = 0
  return (
    <DemoFrame width={448} gap={id === "trace" ? 0 : 16}>
      {(id === "chat" || markdown) && (
        <View style={{ alignSelf: "flex-end" }}>
          <V.Bubble>
            {markdown
              ? "How do I debounce a search input in React?"
              : "How do I stream a response?"}
          </V.Bubble>
        </View>
      )}
      {id === "chat" && (
        <Paragraph>Create a route handler that returns the stream:</Paragraph>
      )}
      {id === "typeset" && (
        <>
          <V.Text type="label-strong">Stream a response</V.Text>
          <Paragraph>
            {
              "Create a route handler that calls `streamText` and returns the stream to the client."
            }
          </Paragraph>
        </>
      )}
      {samples.map((sample, i) => {
        if (id === "trace")
          return (
            <V.TraceDisclosure
              key={i}
              title={sample.title!}
              status={sample.destructive ? "error" : "default"}
              icon={<DemoIcon name="Terminal" muted />}
              defaultOpen
            >
              <CodePane kind={id} sample={sample} />
            </V.TraceDisclosure>
          )
        const available = length - offset,
          before = sample.before ?? "",
          after = sample.after ?? ""
        offset += before.length + sample.code.length + after.length
        if ((stream || markdown) && available <= 0) return null
        const codeLength = Math.min(
          sample.code.length,
          Math.max(0, available - before.length)
        )
        return (
          <React.Fragment key={i}>
            {!!before && <Paragraph>{before.slice(0, available)}</Paragraph>}
            {codeLength > 0 && (
              <CodePane kind={id} sample={sample} limit={codeLength} />
            )}
            {after && available > before.length + sample.code.length ? (
              <Paragraph>
                {after.slice(0, available - before.length - sample.code.length)}
              </Paragraph>
            ) : null}
          </React.Fragment>
        )
      })}
      {id === "chat" && (
        <Paragraph>The client reads it with useChat.</Paragraph>
      )}
      {id === "typeset" && (
        <Paragraph>
          {
            "The `useChat` hook reads the stream on the client and renders the answer while it is written."
          }
        </Paragraph>
      )}
      {(stream || (markdown && length >= total)) && replay}
    </DemoFrame>
  )
}

export const codeExamples = {
  "code-block-basic": () => <CodeExample id="basic" />,
  "code-block-header": () => <CodeExample id="header" />,
  "code-block-actions": () => <CodeExample id="actions" />,
  "code-block-floating-actions": () => <CodeExample id="floating-actions" />,
  "code-block-line-numbers": () => <CodeExample id="line-numbers" />,
  "code-block-start-line": () => <CodeExample id="start-line" />,
  "code-block-wrap": () => <CodeExample id="wrap" />,
  "code-block-highlighted-lines": () => <CodeExample id="highlighted-lines" />,
  "code-block-diff": () => <CodeExample id="diff" />,
  "code-block-height": () => <CodeExample id="height" />,
  "code-block-show-more": () => <CodeExample id="show-more" />,
  "code-block-show-more-scroll": () => <CodeExample id="show-more-scroll" />,
  "code-block-size": () => <CodeExample id="size" />,
  "code-block-destructive": () => <CodeExample id="destructive" />,
  "code-block-trace": () => <CodeExample id="trace" />,
  "code-block-tabs": () => <CodeExample id="tabs" />,
  "code-block-chat": () => <CodeExample id="chat" />,
  "code-block-typeset": () => <CodeExample id="typeset" />,
  "code-block-highlighting": () => <CodeExample id="highlighting" />,
  "code-block-languages": () => <CodeExample id="languages" />,
  "code-block-ansi": () => <CodeExample id="ansi" />,
  "code-block-streaming": () => <CodeExample id="streaming" />,
  "code-block-markdown": () => <CodeExample id="markdown" />,
}

export { CodePane }
