import { createContext, use, useRef, useState, type ReactNode } from "react"
import { AnimatedContent } from "@jackkkonggg/vega-native/controls"
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native"

import { useHeld } from "../framework/use-held"
import { useControlsHost } from "../host.native"
import { notePointer, notePress } from "../key-press.native"
import { button as recipe } from "../recipes"
import {
  ButtonContents,
  ButtonFace,
  SplitHalfFace,
  type ButtonFaceState,
  type SplitEdge,
} from "./button-face.native"
import type {
  ButtonLinkProps,
  ButtonProps,
  SplitButtonProps,
} from "./button.types"

export type * from "./button.types"

/** What a half of a split hears from the button in it. */
type HalfState = ButtonFaceState & Readonly<{ still: boolean }>
const SplitHalfContext = createContext<{
  edge: SplitEdge
  /** The action half is hovered or focused. */
  actionLit: boolean
  report: (state: HalfState) => void
} | null>(null)

const RESTING: HalfState = {
  hovered: false,
  held: false,
  focused: false,
  still: false,
}

/** React Native's presses, focus and hover around the shared face (`button-face.native.tsx`), which draws the button. */
export function Button(props: ButtonProps & { onIntent?: () => void }) {
  const {
    variant = "secondary",
    size = "md",
    icon,
    label,
    children,
    pressed,
    current,
    expanded,
    pending,
  } = props
  const { disabled, testId, autoFocus, onFocusChange, onPress, onIntent } =
    props
  const { useTouch, Pending } = useControlsHost()
  const touch = useTouch()
  const half = use(SplitHalfContext)
  const [hovered, setHovered] = useState(false)
  const [held, setHeld] = useState(false)
  const [focused, setFocused] = useState(false)
  const [focusOnMount] = useState(autoFocus)
  // Return and Space reach React as an ordinary click on the focused button, so a press's
  // event cannot say which it was. Only the keyboard focuses a button and a real click enters it first: the later of
  // the two tells.
  const byKeyboard = useRef(false)
  const idle = !!(disabled || pending)
  const state = {
    hovered: hovered && !idle,
    held: held && !idle,
    focused: focused && !idle,
  }
  const still = !!(pending || expanded)
  useHeld(
    half && [state.hovered, state.held, state.focused, still].join(),
    () => {
      half?.report({ ...state, still })
      return () => half?.report(RESTING)
    }
  )
  const fitted = touch ? "lg" : size
  const contents = (
    <ButtonContents
      {...props}
      size={fitted}
      underline={variant === "quiet" && (state.hovered || state.held)}
    >
      {children}
    </ButtonContents>
  )
  const button = (
    <Pressable
      ref={focusOnMount && !idle ? focusNode : undefined}
      testID={testId}
      role="button"
      aria-label={label ?? words(children)}
      aria-expanded={expanded}
      aria-selected={pressed ?? current}
      disabled={idle}
      {...{ enableFocusRing: false }}
      onHoverIn={() => {
        byKeyboard.current = false
        notePointer()
        setHovered(true)
        onIntent?.()
      }}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => {
        notePress(byKeyboard.current)
        setHeld(!byKeyboard.current)
      }}
      onPressOut={() => setHeld(false)}
      onFocus={() => {
        byKeyboard.current = true
        setFocused(true)
        onIntent?.()
        onFocusChange?.(true)
      }}
      onBlur={() => {
        byKeyboard.current = false
        setFocused(false)
        onFocusChange?.(false)
      }}
      onPress={onPress && (() => onPress())}
      style={[styles.host, idle ? styles.arrow : styles.hand]}
    >
      <ButtonFace
        {...props}
        variant={variant}
        size={fitted}
        state={state}
        edge={half?.edge}
        actionLit={half?.actionLit}
      >
        {icon ? (
          contents
        ) : (
          <AnimatedContent gap={recipe[fitted].gap}>{contents}</AnimatedContent>
        )}
      </ButtonFace>
    </Pressable>
  )
  return pending === undefined ? (
    button
  ) : (
    <Pending pending={pending}>{button}</Pending>
  )
}

export function ButtonLink({ href, onNavigate, ...props }: ButtonLinkProps) {
  const { useLink } = useControlsHost()
  const link = useLink(href, onNavigate)
  return <Button {...props} {...link} />
}

/** An action and its menu, side by side. The half under the pointer grows away from the seam and presses in towards it. */
export function SplitButton({ children, trigger }: SplitButtonProps) {
  const [action, setAction] = useState(RESTING)
  const [menu, setMenu] = useState(RESTING)
  if (trigger == null || typeof trigger === "boolean")
    return <View style={styles.split}>{children}</View>
  const actionLit = action.hovered || action.focused
  const halves = [
    { edge: "start", state: action, report: setAction, content: children },
    { edge: "end", state: menu, report: setMenu, content: trigger },
  ] as const
  return (
    <View style={styles.split}>
      {halves.map(({ edge, state, report, content }) => (
        <SplitHalfContext key={edge} value={{ edge, actionLit, report }}>
          <SplitHalfFace edge={edge} state={state} still={state.still}>
            {content}
          </SplitHalfFace>
        </SplitHalfContext>
      ))}
    </View>
  )
}

function focusNode(node: View | null) {
  node?.focus()
}

/** The plain words among a button's children, which name it to a script or a test. */
function words(children: ReactNode) {
  const plain = [children]
    .flat()
    .filter((part) => typeof part === "string" || typeof part === "number")
  return plain.length > 0 ? plain.join("") : undefined
}

const styles = StyleSheet.create({
  // A column: the face takes the host's width when a caller stretches it, and its own width otherwise.
  host: { alignItems: "stretch" },
  hand: { cursor: "pointer" },
  // React Native macOS takes the desktop's cursors; its types list the phone's two.
  arrow: { cursor: "default" as ViewStyle["cursor"] },
  split: {
    flexDirection: "row",
    alignItems: "stretch",
    flexShrink: 0,
    maxWidth: "100%",
  },
})
