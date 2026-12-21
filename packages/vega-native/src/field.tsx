import React, {
  createContext,
  isValidElement,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { colors } from "@jackkkonggg/vega-tokens"
import type {
  FieldDescriptionProps,
  FieldErrorProps,
  FieldLabelProps,
  FieldProps,
} from "@jackkkonggg/vega-ui/field"
import type { LabelProps } from "@jackkkonggg/vega-ui/label"
import { Platform, Pressable, View, type ViewStyle } from "react-native"

import { macCursor, macFocusOutline, vegaFocusProps } from "./focus"
import {
  Text,
  textHeightRounding,
  textOf,
  textRuns,
  usePalette,
} from "./foundations"
import { useControlRadii } from "./radius"

/** The control a label names, keyed by its `id`; a control without one answers to the field's unnamed label. */
type FieldControl = { disabled: boolean; checked?: boolean }
type FieldState = {
  labels: Readonly<Record<string, string>>
  controls: Readonly<Record<string, FieldControl>>
  description?: string
  error?: string
  /** Set by the field's `data-invalid`, as on web. An error message also makes the field invalid. */
  marked?: boolean
}
type FieldScope = FieldState & {
  setLabel(key: string, text: string | undefined): void
  setControl(
    key: string,
    control: (FieldControl & { activate(): void }) | undefined
  ): void
  setNote(kind: "description" | "error", text: string | undefined): void
  setMarked(marked: boolean): void
  activate(key: string): void
  invalid: boolean
}
const FieldContext = createContext<FieldScope | undefined>(undefined)
/** Set inside a card-style `FieldLabel`, whose inner `Field` shares the card's scope so the card can press its control. */
const InsideFieldCard = createContext(false)
const FieldCardFocus = createContext<((focused: boolean) => void) | undefined>(
  undefined
)
/** The control key of the enclosing card, which a `FieldTitle` inside it names, as the card's label does on web. */
const CardKey = createContext<string | undefined>(undefined)

function without<T>(record: Readonly<Record<string, T>>, key: string) {
  const { [key]: _removed, ...rest } = record
  return rest
}

/**
 * Links its labels, description and error to its controls, as `<label for>` and the browser do on web: a `Label`
 * names the control whose `id` matches its `htmlFor` (or the field's only control) and pressing it activates that
 * control.
 */
function useFieldScope(): FieldScope {
  const [state, setState] = useState<FieldState>({ labels: {}, controls: {} })
  const actions = useRef(new Map<string, () => void>())
  const setLabel = useCallback(
    (key: string, text: string | undefined) =>
      setState((current) =>
        current.labels[key] === text
          ? current
          : {
              ...current,
              labels:
                text === undefined
                  ? without(current.labels, key)
                  : { ...current.labels, [key]: text },
            }
      ),
    []
  )
  const setControl = useCallback(
    (
      key: string,
      control: (FieldControl & { activate(): void }) | undefined
    ) => {
      if (control) actions.current.set(key, control.activate)
      else actions.current.delete(key)
      setState((current) => {
        const previous = current.controls[key]
        if (
          control &&
          previous?.disabled === control.disabled &&
          previous.checked === control.checked
        )
          return current
        return {
          ...current,
          controls: control
            ? {
                ...current.controls,
                [key]: { disabled: control.disabled, checked: control.checked },
              }
            : without(current.controls, key),
        }
      })
    },
    []
  )
  const setNote = useCallback(
    (kind: "description" | "error", text: string | undefined) =>
      setState((current) =>
        current[kind] === text ? current : { ...current, [kind]: text }
      ),
    []
  )
  const setMarked = useCallback(
    (marked: boolean) =>
      setState((current) =>
        current.marked === marked ? current : { ...current, marked }
      ),
    []
  )
  const activate = useCallback((key: string) => {
    actions.current.get(key)?.()
  }, [])
  return useMemo(
    () => ({
      ...state,
      invalid: !!state.marked || !!state.error,
      setLabel,
      setControl,
      setNote,
      setMarked,
      activate,
    }),
    [state, setLabel, setControl, setNote, setMarked, activate]
  )
}

/**
 * Called by a control inside a `Field`: registers how a label press activates it, and returns the accessible name
 * and hint its field gives it.
 */
export function useFieldControl(
  id: string | undefined,
  control: FieldControl & { activate(): void }
) {
  const scope = use(FieldContext)
  const key = id ?? ""
  const activate = useRef(control.activate)
  activate.current = control.activate
  const register = scope?.setControl
  useLayoutEffect(() => {
    register?.(key, {
      disabled: control.disabled,
      checked: control.checked,
      activate: () => activate.current(),
    })
  }, [register, key, control.disabled, control.checked])
  useLayoutEffect(() => () => register?.(key, undefined), [register, key])
  const hint = [scope?.description, scope?.error].filter(Boolean).join(". ")
  return {
    inField: !!scope,
    label: scope?.labels[key],
    hint: hint || undefined,
    invalid: !!scope?.invalid,
  }
}

export function useChoiceField(
  id: string | undefined,
  control: FieldControl & { activate(): void },
  ariaInvalid = false
) {
  const field = useFieldControl(id, control)
  const setCardFocus = use(FieldCardFocus)
  const [focused, setFocused] = useState(false)
  const invalid = ariaInvalid || field.invalid
  return {
    ...field,
    invalid,
    focused,
    setFocus: setCardFocus ?? setFocused,
    hideOutline: !!setCardFocus || invalid,
  }
}

const orientations: Record<
  NonNullable<FieldProps["orientation"]>,
  ViewStyle
> = {
  vertical: { flexDirection: "column" },
  horizontal: { flexDirection: "row", alignItems: "center" },
  // Native screens are narrow; a responsive field stacks, as web's does below its container breakpoint.
  responsive: { flexDirection: "column" },
}

export function Field({
  orientation = "vertical",
  "data-invalid": marked = false,
  children,
  style,
}: FieldProps & { style?: ViewStyle }) {
  const card = use(InsideFieldCard)
  const outer = use(FieldContext)
  const own = useFieldScope()
  const scope = card && outer ? outer : own
  const { setMarked } = scope
  useLayoutEffect(() => {
    setMarked(marked)
  }, [setMarked, marked])
  const hasContent = React.Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === FieldContent
  )
  return (
    <FieldContext value={scope}>
      <InsideFieldCard value={false}>
        <View
          accessibilityRole="none"
          style={[
            { gap: 12, alignSelf: "stretch" },
            orientations[orientation],
            orientation === "horizontal" &&
              hasContent && { alignItems: "flex-start" },
            card && { padding: 12 },
            style,
          ]}
        >
          {children}
        </View>
      </InsideFieldCard>
    </FieldContext>
  )
}

export function FieldContent({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, gap: 4 }}>{children}</View>
}

export function FieldGroup({
  children,
  style,
}: {
  children: ReactNode
  style?: ViewStyle
}) {
  return (
    <View style={[{ gap: 28, alignSelf: "stretch" }, style]}>{children}</View>
  )
}

/**
 * A label for the control whose `id` matches `htmlFor`, or for the only control in its `Field`. It names that control
 * for assistive technology, which then reads the control alone, and pressing the label activates the control.
 */
export function Label({
  htmlFor,
  children,
  style,
}: LabelProps & { htmlFor?: string; style?: ViewStyle }) {
  return (
    <FieldLabelBase htmlFor={htmlFor} compact style={style}>
      {children}
    </FieldLabelBase>
  )
}

/** A field's label. Wrapping a `Field` in it draws a selectable card around that field, as on web. */
export function FieldLabel({
  htmlFor,
  children,
  style,
}: FieldLabelProps & { htmlFor?: string; style?: ViewStyle }) {
  const wrapsField = React.Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === Field
  )
  if (wrapsField)
    return (
      <FieldCard htmlFor={htmlFor} style={style}>
        {children}
      </FieldCard>
    )
  return (
    <FieldLabelBase htmlFor={htmlFor} style={style}>
      {children}
    </FieldLabelBase>
  )
}

function FieldLabelBase({
  htmlFor,
  compact,
  children,
  style,
}: {
  htmlFor?: string
  compact?: boolean
  children: ReactNode
  style?: ViewStyle
}) {
  const p = usePalette()
  const scope = use(FieldContext)
  const key = htmlFor ?? ""
  const text = textOf(children)
  const setLabel = scope?.setLabel
  useLayoutEffect(() => {
    setLabel?.(key, text)
    return () => setLabel?.(key, undefined)
  }, [setLabel, key, text])
  const control = scope?.controls[key]
  const content = textRuns(children, (run) => (
    <Text
      type="label"
      style={[
        { lineHeight: compact ? 14 : 19.25 },
        compact && Platform.OS === "macos" && { top: 2 },
        !compact &&
          control?.checked === undefined && {
            marginBottom: -textHeightRounding(19.25),
          },
        scope?.invalid && { color: p.destructive },
      ]}
    >
      {run}
    </Text>
  ))
  if (!control)
    return (
      <View style={[{ flexDirection: "row", gap: 8 }, style]}>{content}</View>
    )
  return (
    <Pressable
      // The control carries this name, so assistive technology reads the control alone.
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      disabled={control.disabled}
      onPress={() => scope.activate(key)}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          flexShrink: 1,
          opacity: control.disabled ? 0.5 : 1,
        },
        macCursor(control.disabled ? "default" : "pointer"),
        style,
      ]}
    >
      {content}
    </Pressable>
  )
}

function FieldCard({
  htmlFor,
  children,
  style,
}: {
  htmlFor?: string
  children: ReactNode
  style?: ViewStyle
}) {
  const radii = useControlRadii()
  const p = usePalette()
  const own = useFieldScope()
  const outer = use(FieldContext)
  const scope = outer ?? own
  const key = htmlFor ?? ""
  const control = scope.controls[key]
  const checked = !!control?.checked
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const enabled = !!control && !control.disabled
  return (
    <FieldContext value={scope}>
      <FieldCardFocus value={setFocused}>
        <InsideFieldCard value>
          <CardKey value={key}>
            <Pressable
              accessible={false}
              {...vegaFocusProps}
              focusable={false}
              onHoverIn={() => setHovered(true)}
              onHoverOut={() => setHovered(false)}
              disabled={!enabled}
              onPress={() => scope.activate(key)}
              style={[
                {
                  alignSelf: "stretch",
                  borderWidth: 1,
                  borderRadius: radii.md,
                  borderColor: checked
                    ? p.primary + (p === colors.dark ? "33" : "4d")
                    : p.border,
                  backgroundColor: checked
                    ? p.primary + (p === colors.dark ? "1a" : "0d")
                    : "transparent",
                  opacity: control?.disabled ? 0.5 : 1,
                },
                enabled &&
                  hovered && { backgroundColor: p.muted.slice(0, 7) + "80" },
                enabled &&
                  focused && {
                    borderColor: p.ring,
                    ...macFocusOutline(true, p.ring),
                  },
                macCursor(control?.disabled ? "default" : "pointer"),
                style,
              ]}
            >
              {children}
            </Pressable>
          </CardKey>
        </InsideFieldCard>
      </FieldCardFocus>
    </FieldContext>
  )
}

export function FieldTitle({ children }: { children: ReactNode }) {
  const setLabel = use(FieldContext)?.setLabel
  const key = use(CardKey)
  const text = textOf(children)
  useLayoutEffect(() => {
    if (key === undefined) return
    setLabel?.(key, text)
    return () => setLabel?.(key, undefined)
  }, [setLabel, key, text])
  return textRuns(children, (text) => (
    <Text type="label" style={{ lineHeight: 20 }}>
      {text}
    </Text>
  ))
}

function useFieldNote(kind: "description" | "error", children: ReactNode) {
  const setNote = use(FieldContext)?.setNote
  const text = textOf(children)
  useLayoutEffect(() => {
    setNote?.(kind, text)
    return () => setNote?.(kind, undefined)
  }, [setNote, kind, text])
}

export function FieldDescription({ children }: FieldDescriptionProps) {
  const p = usePalette()
  useFieldNote("description", children)
  return textRuns(children, (text) => (
    <Text
      type="body-sm"
      style={{ color: p["muted-foreground"], lineHeight: 21 }}
    >
      {text}
    </Text>
  ))
}

export function FieldError({ children }: FieldErrorProps) {
  const p = usePalette()
  useFieldNote("error", children)
  if (children === undefined || children === null || children === false)
    return null
  return textRuns(children, (text) => (
    <Text
      accessibilityLiveRegion="polite"
      type="body-sm"
      style={{ color: p.destructive, lineHeight: 21 }}
    >
      {text}
    </Text>
  ))
}
