import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import {
  Animated,
  Easing,
  Platform,
  useWindowDimensions,
  View,
} from "react-native"

import { DemoFrame, DemoRow, Hint } from "./layout"
import { PanelTrigger } from "./overlay-panel"
import fixtures from "./search-fixtures.json"

type Kind = keyof typeof fixtures.questions
type Answers = Record<string, string[]>
type Item = {
  name: string
  title: string
  description?: string
  required: boolean
  multiple?: boolean
  choices: readonly {
    value: string
    label: string
    description?: string
    checked?: boolean
  }[]
  input?: { label: string; initial?: string; placeholder?: string }
}
type Definition = {
  items: readonly Item[]
  initial: string
  submit: string
  toast: string
  progress: boolean
  shortcuts?: string
}
function defaults(def: Definition, kind: Kind): Answers {
  return Object.fromEntries(
    def.items.map((q) => [
      q.name,
      kind === "conditional" && q.name === "runtime"
        ? ["local"]
        : q.input?.initial
          ? [q.input.initial]
          : q.choices.filter((c) => c.checked).map((c) => c.value),
    ])
  )
}
function StepTransition({
  step,
  children,
}: {
  step: string
  children: React.ReactNode
}) {
  const t = useRef(new Animated.Value(1)).current
  const reduced = V.useReducedMotion()
  React.useLayoutEffect(() => {
    if (reduced) {
      t.setValue(1)
      return
    }
    t.setValue(0)
    const animation = Animated.timing(t, {
      toValue: 1,
      duration: 300,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: V.nativeMotionDriver,
      isInteraction: false,
    })
    animation.start()
    return () => animation.stop()
  }, [step, reduced, t])
  return (
    <Animated.View
      style={{
        opacity: t,
        transform: [
          {
            translateY: t.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  )
}
const keys: Record<string, string> = {
  direction: "Direction",
  signals: "Progress signals",
  timing: "Timing",
  context: "Context",
  approach: "Approach",
  task: "Task",
  constraints: "Constraints",
  review: "Review",
  action: "Action",
  detail: "Detail",
  audience: "Audience",
  scope: "Scope",
  checks: "Verification",
  output: "Output",
  change: "Migration",
  verification: "Verification",
  notes: "Notes",
  runtime: "Runtime",
  environment: "Environment",
  approval: "Approval",
  permission: "Permission",
  strategy: "Commits",
  tests: "Tests",
  delivery: "Delivery",
}
function summary(
  kind: Kind,
  def: Definition,
  answers: Answers,
  skippedItem: string | null,
  shortcut: string
) {
  const fields = def.items.map((q) => {
    const field =
      kind === "card" && q.name === "output"
        ? "Handoff"
        : kind === "dialog" && q.name === "tests"
          ? "Verification"
          : keys[q.name]
    let value = answers[q.name]?.join(", ") || "None"
    if (
      kind === "conditional" &&
      q.name === "environment" &&
      answers.runtime[0] !== "cloud"
    )
      value = "Not applicable"
    if (q.name === "constraints" && skippedItem === q.name) value = "Skipped"
    return field + ": " + value
  })
  if (kind === "shortcuts") fields.push("Shortcuts: " + shortcut)
  return fields.join(" · ")
}
const modes = [
  { value: "none", label: "No shortcuts" },
  { value: "letters", label: "Letters" },
  { value: "numbers", label: "Numbers" },
]
const checkpoints: Record<string, string> = {
  scope: "Change scope",
  checks: "Verification",
  output: "Final output",
}
function Questions({
  kind,
  notify,
  close,
}: {
  kind: Kind
  notify: (title: string, description?: string) => void
  close?: () => void
}) {
  const compact = useWindowDimensions().width < 640
  const actionStyle = compact ? { minHeight: 44 } : undefined
  const def: Definition = fixtures.questions[kind]
  const [current, go] = useState(def.initial),
    [answers, answer] = useState<Answers>(() => defaults(def, kind)),
    [shortcut, mode] = useState(
      def.shortcuts === "shortcuts" ? "letters" : (def.shortcuts ?? "none")
    )
  const [skippedItem, skip] = useState<string | null>(null),
    [error, invalid] = useState(""),
    [editing, edit] = useState(false),
    p = V.usePalette()
  const steps = def.items.filter(
    (q) =>
      kind !== "conditional" ||
      q.name !== "environment" ||
      answers.runtime[0] === "cloud"
  )
  const index = Math.max(
      0,
      steps.findIndex((q) => q.name === current)
    ),
    item = steps[index],
    values = answers[item.name],
    last = index === steps.length - 1,
    card = kind === "card" || kind === "validation"
  const freeform =
    values.find((value) => !item.choices.some((c) => c.value === value)) ?? ""
  function write(next: string[]) {
    answer((prev) => ({ ...prev, [item.name]: next }))
    invalid("")
    if (skippedItem === item.name) skip(null)
  }
  function pick(value: string) {
    write(
      item.multiple
        ? values.includes(value)
          ? values.filter((v) => v !== value)
          : [...values, value]
        : [value]
    )
  }
  function step(next: number) {
    invalid("")
    edit(false)
    go(steps[next].name)
  }
  function proceed() {
    if (skippedItem !== item.name && !values.some((v) => v.trim())) {
      invalid(
        item.required
          ? "Choose an answer to continue."
          : "Choose an answer or skip this question."
      )
      return
    }
    if (!last) {
      step(index + 1)
      return
    }
    if (
      kind === "validation" &&
      answers.detail[0] === "summary" &&
      answers.audience[0] === "public"
    ) {
      go("detail")
      invalid("Public answers need enough context. Choose a complete answer.")
      return
    }
    notify(def.toast, summary(kind, def, answers, skippedItem, shortcut))
    close?.()
  }
  function reset() {
    answer(defaults(def, kind))
    go(def.initial)
    invalid("")
    skip(null)
    notify("Saved answers restored")
  }
  const shortcuts =
    shortcut === "none"
      ? []
      : item.choices.map((_, i) =>
          shortcut === "letters" ? String.fromCharCode(65 + i) : String(i + 1)
        )
  const hotkeys =
    Platform.OS === "macos" && !editing && shortcuts.length
      ? {
          keyDownEvents: shortcuts.map((key) => ({ key: key.toLowerCase() })),
          onKeyDown: (event: {
            nativeEvent: { key: string }
            preventDefault(): void
            stopPropagation(): void
          }) => {
            const i = shortcuts.indexOf(event.nativeEvent.key.toUpperCase())
            if (i >= 0) {
              event.preventDefault()
              event.stopPropagation()
              pick(item.choices[i].value)
            }
          },
        }
      : {}
  const progress = def.progress && (
    <View style={{ gap: 8 }}>
      {kind === "progress" && (
        <View style={{ flexDirection: "row", gap: 6 }}>
          {steps.map((q, i) => (
            <View
              key={q.name}
              style={{
                height: 6,
                flex: 1,
                borderRadius: 3,
                backgroundColor: i <= index ? p.primary : p.muted,
              }}
            />
          ))}
        </View>
      )}
      <V.Text
        accessibilityLiveRegion="polite"
        type="caption"
        style={{ color: p["muted-foreground"], lineHeight: 16 }}
      >
        {kind === "validation"
          ? index + 1 + " / " + steps.length
          : (kind === "progress" ? "Checkpoint " : "Question ") +
            (index + 1) +
            " of " +
            steps.length}
      </V.Text>
    </View>
  )
  const question = (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <V.Text
            accessibilityRole="header"
            type="label-strong"
            style={{ fontSize: 16, lineHeight: 24 }}
          >
            {item.title}
          </V.Text>
          {!!item.description && <Hint>{item.description}</Hint>}
        </View>
        {card && progress}
      </View>
      <View style={{ gap: 12 }}>
        {item.choices.map((c, i) => (
          <V.QuestionnaireChoice
            key={c.value}
            label={c.label}
            description={c.description}
            checked={values.includes(c.value)}
            multiple={item.multiple}
            shortcut={shortcuts[i]}
            invalid={!!error}
            onPress={() => pick(c.value)}
          />
        ))}
        {item.input && (
          <V.Input
            style={{
              minHeight: compact ? 44 : 36,
              paddingHorizontal: 10,
              paddingVertical: 4,
            }}
            label={item.input.label}
            hideLabel
            value={freeform}
            placeholder={item.input.placeholder}
            onFocus={() => edit(true)}
            onBlur={() => edit(false)}
            onChangeText={(text) => write(text.length ? [text] : [])}
          />
        )}
      </View>
      {!!error && (
        <V.Text
          type="body-sm"
          accessibilityLiveRegion="polite"
          style={{ color: p.destructive }}
        >
          {error}
        </V.Text>
      )}
    </View>
  )
  const content = (
    <View {...hotkeys} style={{ gap: 24 }}>
      {!card && progress}
      {kind === "animated" ? (
        <StepTransition step={current}>{question}</StepTransition>
      ) : (
        question
      )}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <DemoRow>
          {!!close && (
            <V.Button variant="outline" style={actionStyle} onPress={close}>
              Cancel
            </V.Button>
          )}
          {index > 0 && (
            <V.Button
              variant="outline"
              style={actionStyle}
              onPress={() => step(index - 1)}
            >
              Previous
            </V.Button>
          )}
        </DemoRow>
        <DemoRow>
          {kind === "resume" && (
            <V.Button variant="outline" style={actionStyle} onPress={reset}>
              Reset changes
            </V.Button>
          )}
          {(kind === "skip" || kind === "demo") && !item.required && (
            <V.Button
              variant="outline"
              style={actionStyle}
              onPress={() => {
                write([])
                skip(item.name)
                step(index + 1)
              }}
            >
              Skip
            </V.Button>
          )}
          <V.Button
            style={actionStyle}
            disabled={kind === "navigation-state" && !values.length}
            variant={
              kind === "navigation-state" && !last ? "secondary" : "default"
            }
            onPress={proceed}
          >
            {last ? def.submit : "Next"}
          </V.Button>
        </DemoRow>
      </View>
    </View>
  )
  if (kind === "controlled" || kind === "shortcuts")
    return (
      <View
        style={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 448,
          alignSelf: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <View style={{ alignSelf: "flex-end" }}>
          {kind === "controlled" ? (
            <Hint>Current checkpoint: {checkpoints[item.name]}</Hint>
          ) : (
            <V.Select
              hideLabel
              label="Shortcut style"
              options={modes}
              value={shortcut}
              onValueChange={mode}
            />
          )}
        </View>
        {content}
      </View>
    )
  return (
    <DemoFrame width={448}>
      {card ? <V.Card style={{ padding: 24 }}>{content}</V.Card> : content}
    </DemoFrame>
  )
}
export function QuestionnaireExample({ kind }: { kind: Kind }) {
  const [notice, set] = useState<V.ToastMessage | null>(null)
  const notify = (title: string, description?: string) =>
    set({ id: String(Date.now()), title, description })
  return (
    <>
      {kind === "dialog" ? (
        <PanelTrigger label="Open clarification" width={512}>
          {(close) => (
            <View style={{ padding: 24 }}>
              <Questions kind={kind} close={close} notify={notify} />
            </View>
          )}
        </PanelTrigger>
      ) : (
        <Questions kind={kind} notify={notify} />
      )}
      {notice && (
        <V.Toast floating message={notice} onDismiss={() => set(null)} />
      )}
    </>
  )
}
