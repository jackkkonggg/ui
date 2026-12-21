import React, { useEffect, useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { Linking, View } from "react-native"

import { useArticleTop } from "../example-viewport"
import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

type Glyph = React.ComponentProps<typeof DemoIcon>["name"]
function Mark({ name, error = false }: { name: Glyph; error?: boolean }) {
  const p = V.usePalette()
  return (
    <DemoIcon
      name={name}
      color={error ? p.destructive : p["muted-foreground"]}
    />
  )
}
function Log({
  children,
  error = false,
  diff = false,
}: {
  children: string
  error?: boolean
  diff?: boolean
}) {
  const p = V.usePalette()
  return (
    <View
      style={{
        gap: 0,
        padding: 12,
        backgroundColor: p.muted,
        borderWidth: 1,
        borderRadius: radii.lg,
        borderColor: error ? p.destructive : p.border,
      }}
    >
      {children.split("\n").map((line, i) => {
        const plus = diff && line.startsWith("+"),
          minus = diff && line.startsWith("-")
        return (
          <V.Text
            key={i}
            selectable
            type="metadata"
            style={{
              fontSize: 12,
              lineHeight: 18,
              color:
                error || minus
                  ? p.destructive
                  : plus
                    ? "#16a34a"
                    : p.foreground,
              backgroundColor: plus
                ? "#16a34a18"
                : minus
                  ? p.destructive + "18"
                  : "transparent",
            }}
          >
            {line}
          </V.Text>
        )
      })}
    </View>
  )
}
function TraceCard({ children }: { children: React.ReactNode }) {
  return (
    <DemoFrame width={384} gap={8}>
      {children}
    </DemoFrame>
  )
}
function TraceLink({
  title,
  url,
  icon = "Globe",
}: {
  title: string
  url?: string
  icon?: Glyph
}) {
  const top = useArticleTop()
  return (
    <V.TraceLine
      link
      title={title}
      icon={<Mark name={icon} />}
      trailing={<Mark name={url ? "ArrowUpRight" : "CaretRight"} />}
      onPress={url ? () => void Linking.openURL(url) : top}
    />
  )
}
const sources = [
  [
    "Install Astro | docs.astro.build",
    "https://docs.astro.build/en/install-and-setup/",
  ],
  ["create-astro | npmjs.com", "https://www.npmjs.com/package/create-astro"],
  [
    "Settings: minimumReleaseAge | pnpm.io",
    "https://pnpm.io/settings#minimumreleaseage",
  ],
]
const cacheResults = [
  ["Caching build outputs", "https://nextjs.org/docs/app/guides/caching"],
  [
    "Image optimization reference",
    "https://nextjs.org/docs/app/api-reference/components/image",
  ],
  ["Deploy hooks and cache keys", "https://vercel.com/docs/deploy-hooks"],
]
const explored = [
  "apps/v4/lib/docs.ts",
  "apps/v4/lib/components.ts",
  "apps/v4/next.config.mjs",
  "apps/v4/package.json",
]
function PanelRow({
  title,
  icon,
  detail,
  helper,
  headline = title,
  sheet = false,
  children,
}: {
  title: string
  icon: Glyph
  detail?: string
  helper: string
  headline?: string
  sheet?: boolean
  children: React.ReactNode
}) {
  const [open, set] = useState(false),
    anchor = useRef<View>(null)
  return (
    <>
      <V.TraceLine
        ref={anchor}
        title={title}
        description={detail}
        icon={<Mark name={icon} />}
        trailing={<Mark name="CaretRight" />}
        expanded={open}
        onPress={() => set(true)}
      />
      {open && (
        <V.Overlay
          placement={sheet ? "sheet" : "dialog"}
          side={sheet ? "right" : undefined}
          returnFocus={anchor}
          onDismiss={() => set(false)}
          trapFocus
          preferredWidth={sheet ? 400 : 448}
        >
          <View style={{ gap: 18 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <View style={{ gap: 4, flex: 1 }}>
                <V.Text accessibilityRole="header" type="panel-title">
                  {headline}
                </V.Text>
                <Hint>{helper}</Hint>
              </View>
              <V.Button
                variant="ghost"
                size="icon-xs"
                aria-label="Close"
                onClick={() => set(false)}
              >
                <V.Icon name="close" />
              </V.Button>
            </View>
            <View style={{ gap: 8 }}>{children}</View>
          </View>
        </V.Overlay>
      )}
    </>
  )
}
function NodeVersion({ start = false }: { start?: boolean }) {
  return (
    <V.TraceDisclosure
      title="Ran node --version"
      icon={<Mark name="Terminal" />}
      defaultOpen={start}
    >
      <Log>{"\u0024 node --version\nv24.18.0"}</Log>
    </V.TraceDisclosure>
  )
}
function Steps() {
  return (
    <TraceCard>
      <V.TraceDisclosure
        title="Looking into the slow deploy"
        defaultOpen
        status="running"
      >
        <V.TraceDisclosure
          title="Searched for the checkout build log"
          icon={<Mark name="MagnifyingGlass" />}
        >
          <DemoRow style={{ justifyContent: "flex-start" }}>
            <V.Badge>vercel.com</V.Badge>
            <V.Badge>github.com</V.Badge>
          </DemoRow>
        </V.TraceDisclosure>
        <TraceLink title="Read the last twelve deploys" icon="FileText" />
        <V.TraceDisclosure
          title="Searching for the cache key"
          status="running"
          icon={<Mark name="MagnifyingGlass" />}
        >
          <Log>cache key image optimization</Log>
        </V.TraceDisclosure>
      </V.TraceDisclosure>
    </TraceCard>
  )
}
function Turn() {
  return (
    <TraceCard>
      <V.TraceDisclosure
        title="Worked for 2m 4s, 1 command failed"
        status="error"
        defaultOpen
      >
        <V.TraceDisclosure
          title="Thought"
          description="12s"
          icon={<Mark name="Brain" />}
        >
          <Hint>
            I should check which package managers are installed before I
            scaffold anything.
          </Hint>
        </V.TraceDisclosure>
        <V.TraceDisclosure
          title="Ran 2 commands, 1 failed"
          status="error"
          icon={<Mark name="Terminal" error />}
          defaultOpen
        >
          <V.TraceLine
            title="Ran node --version"
            icon={<Mark name="Terminal" />}
          />
          <V.TraceDisclosure
            title="Failed to run pnpm --version"
            status="error"
            icon={<Mark name="Terminal" error />}
          >
            <Log error>command not found: pnpm</Log>
          </V.TraceDisclosure>
        </V.TraceDisclosure>
        <Hint>Node is installed and pnpm is not. Reading the docs config.</Hint>
        <TraceLink title="Read apps/v4/lib/docs.ts" icon="FileText" />
      </V.TraceDisclosure>
    </TraceCard>
  )
}
const commitFiles = [
  {
    path: "app/login/page.tsx",
    added: false,
    additions: 2,
    deletions: 2,
    diff: `@@ -14,7 +14,7 @@ export default async function LoginPage({
   searchParams,
 }) {
   const { next } = await searchParams
-  const redirectTo =
-    next && next.startsWith("/") ? next : "/"
+  const redirectTo = safeRedirect(next)
+
   return <LoginForm redirectTo={redirectTo} />
 }`,
  },
  {
    path: "lib/auth/redirect.ts",
    added: true,
    additions: 7,
    deletions: 0,
    diff: `@@ -0,0 +1,7 @@
+export function safeRedirect(next: string | undefined) {
+  if (!next || !next.startsWith("/") || next.startsWith("//")) {
+    return "/"
+  }
+
+  return next
+}`,
  },
]

function Commit() {
  return (
    <TraceCard>
      <V.TraceDisclosure
        title="Committed a1b2c3: Fix the login redirect"
        defaultOpen
        icon={<Mark name="GitCommit" />}
      >
        {commitFiles.map((file) => (
          <PanelRow
            key={file.path}
            title={(file.added ? "Added " : "Edited ") + file.path}
            icon={file.added ? "FilePlus" : "FileText"}
            detail={"+" + file.additions + " −" + file.deletions}
            headline={file.path}
            helper={
              file.additions + " additions, " + file.deletions + " deletions"
            }
            sheet
          >
            <Log diff>{file.diff}</Log>
          </PanelRow>
        ))}
      </V.TraceDisclosure>
    </TraceCard>
  )
}
const tools = [
  ["node --version", "v24.18.0"],
  ["npm --version", "11.6.2"],
  ["pnpm --version", "command not found: pnpm"],
]
const reasoning =
  "The build log shows install and compile finish in under a minute. Image optimization takes almost four, and it reruns on every deploy because the cache key includes the commit hash."
const slowAnswer =
  "Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash."
function ConversationTrace({ thinking = false }: { thinking?: boolean }) {
  const [phase, set] = useState(-1),
    [expanded, expand] = useState<boolean | undefined>(),
    end = thinking ? Math.ceil(reasoning.length / 6) + 1 : tools.length
  useEffect(() => {
    if (phase < 0 || phase >= end) return
    const timer = setTimeout(
      () => set((i) => i + 1),
      thinking ? (phase === end - 1 ? 400 : 60) : 900
    )
    return () => clearTimeout(timer)
  }, [phase, end, thinking])
  const done = phase === end
  return (
    <DemoFrame width={384} gap={16}>
      <View style={{ minHeight: 288, paddingVertical: 24, gap: 16 }}>
        {phase >= 0 && (
          <>
            <V.Bubble outgoing>
              {thinking
                ? "Why is the checkout deploy so slow?"
                : "Which package managers are installed?"}
            </V.Bubble>
            {thinking ? (
              <V.TraceDisclosure
                title={done ? "Thought" : "Thinking"}
                icon={<Mark name="Brain" />}
                expanded={expanded ?? !done}
                onExpandedChange={expand}
              >
                <Hint>{reasoning.slice(0, Math.max(1, phase + 1) * 6)}</Hint>
              </V.TraceDisclosure>
            ) : (
              <View style={{ gap: 8 }}>
                {tools.slice(0, phase + 1).map(([cmd, output], i) => {
                  const running = phase === i,
                    failed = i === 2 && !running
                  return running ? (
                    <V.TraceLine
                      key={cmd}
                      title={"Running " + cmd}
                      status="running"
                      icon={<V.Spinner />}
                    />
                  ) : (
                    <V.TraceDisclosure
                      key={cmd}
                      title={(failed ? "Failed to run " : "Ran ") + cmd}
                      status={failed ? "error" : "default"}
                      icon={<Mark name="Terminal" error={failed} />}
                    >
                      <Log error={failed}>{output}</Log>
                    </V.TraceDisclosure>
                  )
                })}
              </View>
            )}
            {done && (
              <V.Text type="body-sm">
                {thinking
                  ? slowAnswer
                  : "Node 24 and npm 11 are installed. pnpm is not."}
              </V.Text>
            )}
          </>
        )}
        {(phase < 0 || done) && (
          <View style={{ marginTop: "auto" }}>
            <V.Button
              variant="outline"
              size="sm"
              onClick={() => {
                expand(undefined)
                set(done ? -1 : 0)
              }}
            >
              {done ? "Reset" : "Send message"}
            </V.Button>
          </View>
        )}
      </View>
    </DemoFrame>
  )
}
function OpenTrace() {
  const [open, setOpen] = useState(false)
  return (
    <TraceCard>
      <NodeVersion start />
      <V.TraceDisclosure
        expanded={open}
        onExpandedChange={setOpen}
        title="Ran pnpm --version"
        icon={<Mark name="Terminal" />}
      >
        <Log>{"\u0024 pnpm --version\n10.33.4"}</Log>
      </V.TraceDisclosure>
      <V.Button size="sm" variant="outline" onClick={() => setOpen(!open)}>
        {open ? "Hide the pnpm output" : "Show the pnpm output"}
      </V.Button>
    </TraceCard>
  )
}

export const traceExamples = {
  "trace-static": () => (
    <TraceCard>
      <V.TraceLine
        icon={<Mark name="GitBranch" />}
        title="Created branch fix/frozen-lockfile"
      />
    </TraceCard>
  ),
  "trace-status": () => (
    <TraceCard>
      <V.TraceLine
        title="Ran pnpm install"
        icon={<Mark name="CheckCircle" />}
      />
      <V.TraceLine
        title="Failed to run pnpm lint"
        status="error"
        icon={<Mark name="WarningCircle" error />}
      />
      <V.TraceLine
        title="Running pnpm build"
        status="running"
        icon={<V.Spinner icon="circle-notch" />}
      />
      <V.TraceLine
        title="Run pnpm test"
        status="pending"
        icon={<Mark name="Circle" />}
      />
    </TraceCard>
  ),
  "trace-description": () => (
    <TraceCard>
      <V.TraceLine
        icon={<Mark name="FileText" />}
        title="Edited components/settings/notification-preferences-form.tsx"
        description="+48 −12"
      />
      <V.TraceLine
        icon={<Mark name="Terminal" />}
        title="Ran pnpm test"
        description="14s"
      />
      <V.TraceLine
        icon={<Mark name="MagnifyingGlass" />}
        title="Searched for useChat"
        description="8 results"
      />
    </TraceCard>
  ),
  "trace-collapsible": () => (
    <TraceCard>
      <NodeVersion />
    </TraceCard>
  ),
  "trace-open": OpenTrace,
  "trace-link": () => (
    <TraceCard>
      <TraceLink title="Read apps/v4/lib/docs.ts" icon="FileText" />
      <TraceLink title={sources[0][0]} url={sources[0][1]} />
    </TraceCard>
  ),
  "trace-dialog": () => (
    <TraceCard>
      <PanelRow
        title="Searched the web for cache keys"
        icon="Globe"
        helper="Three results were used in the response."
      >
        {cacheResults.map(([title, url]) => (
          <TraceLink key={url} title={title} url={url} />
        ))}
      </PanelRow>
    </TraceCard>
  ),
  "trace-sheet": () => (
    <TraceCard>
      <PanelRow
        title="Explored 4 files"
        icon="MagnifyingGlass"
        helper="Files read while preparing the response."
        sheet
      >
        {explored.map((file) => (
          <V.Text key={file} type="metadata">
            {file}
          </V.Text>
        ))}
      </PanelRow>
    </TraceCard>
  ),
  "trace-group": () => (
    <TraceCard>
      <V.TraceLine
        title="Searched for minimumReleaseAge"
        icon={<Mark name="MagnifyingGlass" />}
      />
      <V.TraceLine
        title="Read pnpm-workspace.yaml"
        icon={<Mark name="FileText" />}
      />
      <V.TraceLine title="Ran pnpm install" icon={<Mark name="Terminal" />} />
    </TraceCard>
  ),
  "trace-sources": () => (
    <TraceCard>
      <V.TraceDisclosure
        title="Used 3 sources"
        defaultOpen
        icon={<Mark name="Globe" />}
      >
        {sources.map(([title, url]) => (
          <TraceLink key={url} title={title} url={url} />
        ))}
      </V.TraceDisclosure>
    </TraceCard>
  ),
  "trace-steps": Steps,
  "trace-commit": Commit,
  "trace-turn": Turn,
  "trace-thinking": () => <ConversationTrace thinking />,
  "trace-tool-calls": () => <ConversationTrace />,
}
