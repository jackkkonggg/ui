import React, { useEffect, useRef, useState } from "react"
import { AccessibilityInfo, Platform, View } from "react-native"

import type { Choice } from "./choices"
import { Button, Input, type InputProps } from "./controls"
import { Progress } from "./display"
import { Field, FieldLabel } from "./field"
import { Icon, Text, usePalette } from "./foundations"
import { NotificationViewport, type NoticePosition } from "./overlay"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { useControlRadii } from "./radius"

export function Textarea(props: InputProps) {
  return (
    <Input
      {...props}
      multiline
      style={[
        {
          minHeight: 64,
          paddingVertical: Platform.OS === "macos" ? 3 : 6,
          textAlignVertical: "top",
        },
        props.style,
      ]}
    />
  )
}
export function Form({
  children,
  onSubmit,
  submitLabel = "Save",
  disabled = false,
}: {
  children: React.ReactNode
  onSubmit: () => void
  submitLabel?: string
  disabled?: boolean
}) {
  return (
    <View style={{ gap: 14 }}>
      {children}
      <Button disabled={disabled} onClick={onSubmit}>
        {submitLabel}
      </Button>
    </View>
  )
}
export type Question = { id: string; title: string; choices: readonly Choice[] }
export function Questionnaire({
  questions,
  onComplete,
}: {
  questions: readonly Question[]
  onComplete: (answers: Record<string, string>) => void
}) {
  const [index, go] = useState(0),
    [answers, answer] = useState<Record<string, string>>({}),
    q = questions[Math.min(index, questions.length - 1)]
  if (!q) return null
  return (
    <View style={{ gap: 12 }}>
      <Text type="metadata">
        Question {Math.min(index + 1, questions.length)} of {questions.length}
      </Text>
      <Progress value={index + 1} max={questions.length} />
      <Text type="label">{q.title}</Text>
      <RadioGroup
        aria-label={q.title}
        value={answers[q.id] ?? null}
        onValueChange={(value) =>
          value !== null && answer((prev) => ({ ...prev, [q.id]: value }))
        }
      >
        {q.choices.map((choice) => (
          <Field key={choice.value} orientation="horizontal">
            <RadioGroupItem value={choice.value} disabled={choice.disabled} />
            <FieldLabel>{choice.label}</FieldLabel>
          </Field>
        ))}
      </RadioGroup>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Button disabled={index === 0} onClick={() => go((i) => i - 1)}>
          Back
        </Button>
        <Button
          disabled={
            !q.choices.some((c) => c.value === answers[q.id] && !c.disabled)
          }
          onClick={() =>
            index < questions.length - 1
              ? go((i) => i + 1)
              : onComplete(answers)
          }
        >
          {index === questions.length - 1 ? "Finish" : "Next"}
        </Button>
      </View>
    </View>
  )
}
export type ToastMessage = {
  id: string
  title: string
  icon?: React.ReactNode
  priority?: "polite" | "assertive"
  description?: string
  action?: { label: string; onPress: () => void }
}
export function Toast({
  message,
  onDismiss,
  duration = 5000,
  floating = false,
  variant = "toast",
  position,
}: {
  message: ToastMessage
  onDismiss: () => void
  duration?: number
  floating?: boolean
  variant?: "toast" | "sonner"
  position?: NoticePosition
}) {
  const radii = useControlRadii()
  const p = usePalette(),
    dismiss = useRef(onDismiss)
  dismiss.current = onDismiss
  const [focused, focus] = useState(false),
    [stackPaused, setStackPaused] = useState(false),
    [screenReader, sr] = useState(true)
  useEffect(() => {
    let live = true
    AccessibilityInfo.isScreenReaderEnabled().then((v) => {
      if (live) sr(v)
    })
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", sr)
    return () => {
      live = false
      sub.remove()
    }
  }, [])
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(
      [message.title, message.description].filter(Boolean).join(". ")
    )
  }, [message.id, message.title, message.description])
  useEffect(() => {
    if (duration <= 0 || focused || stackPaused || screenReader) return
    const timer = setTimeout(() => dismiss.current(), duration)
    return () => clearTimeout(timer)
  }, [message.id, duration, focused, stackPaused, screenReader])
  const content = (
    <View
      onFocus={() => focus(true)}
      onBlur={() => focus(false)}
      accessibilityLiveRegion={message.priority}
      style={{
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: radii.lg,
        backgroundColor: p.popover,
      }}
    >
      {message.icon}
      <View style={{ flex: 1, gap: 4 }}>
        <Text type="label">{message.title}</Text>
        {message.description && (
          <Text type="body-sm">{message.description}</Text>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
        {message.action && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              message.action?.onPress()
              onDismiss()
            }}
          >
            {message.action.label}
          </Button>
        )}
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Dismiss notification"
          onClick={onDismiss}
        >
          <Icon name="close" />
        </Button>
      </View>
    </View>
  )
  return floating ? (
    <NotificationViewport
      position={position}
      variant={variant}
      onDismiss={onDismiss}
      onPauseChange={setStackPaused}
    >
      {content}
    </NotificationViewport>
  ) : (
    content
  )
}
export function Sonner({
  messages,
  onDismiss,
}: {
  messages: readonly ToastMessage[]
  onDismiss: (id: string) => void
}) {
  return (
    <View style={{ gap: 6 }}>
      {messages.map((m) => (
        <Toast
          floating
          variant="sonner"
          key={m.id}
          message={m}
          onDismiss={() => onDismiss(m.id)}
        />
      ))}
    </View>
  )
}
