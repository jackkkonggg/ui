import React, { createContext, useContext, useId, useLayoutEffect } from "react"
import { Animated, type AccessibilityState, type ViewStyle } from "react-native"

import { useDirection } from "./direction"
import { usePressScale } from "./motion"

/** What each joined item last reported about itself, while it is mounted. */
function useReports<T>() {
  const [reports, setReports] = React.useState<Record<string, T>>({})
  const report = React.useCallback((key: string, value: T | undefined) => {
    setReports((current) => {
      if (current[key] === value) return current
      const { [key]: _old, ...rest } = current
      return value === undefined ? rest : { ...rest, [key]: value }
    })
  }, [])
  return [reports, report] as const
}

type Edge = {
  index: number
  vertical: boolean
  previousActive: boolean
  nextOutlined: boolean
  report: (index: string, active: boolean | undefined) => void
}
export const JoinedEdge = createContext<Edge | null>(null)

export function useJoinedEdges() {
  const [outlined, report] = useReports<boolean>()
  return (index: number, vertical: boolean): Edge => ({
    index,
    vertical,
    report,
    previousActive: !!outlined[index - 1],
    nextOutlined: outlined[index + 1] !== undefined,
  })
}

/** The later segment owns a shared stroke even when the earlier one is hovered. */
export function useJoinedStroke(
  outlined: boolean,
  active: boolean,
  hot: string
): ViewStyle | undefined {
  const edge = useContext(JoinedEdge)
  const index = edge?.index
  const report = outlined ? edge?.report : undefined
  useLayoutEffect(() => {
    if (!report || index === undefined) return
    report(String(index), active)
    return () => report(String(index), undefined)
  }, [report, index, active])
  if (!outlined || !edge) return
  return edge.vertical
    ? {
        ...(edge.previousActive && { borderTopColor: hot }),
        ...(edge.nextOutlined && { borderBottomColor: "transparent" }),
      }
    : {
        ...(edge.previousActive && { borderStartColor: hot }),
        ...(edge.nextOutlined && { borderEndColor: "transparent" }),
      }
}

/** What a half's button is doing, the earlier outranking the later. */
const halfStates = ["held", "pressed", "over", "focused"] as const
type HalfState = (typeof halfStates)[number]
const SplitHalfContext = createContext<
  ((key: string, state: HalfState | undefined) => void) | null
>(null)

/**
 * Tells the half of a split button around this one what it is doing, so the half moves with everything it holds. An open menu
 * or work in progress holds it still.
 */
export function useSplitHalf({
  focused,
  hovered,
  pressed,
  pending,
  state,
}: {
  focused: boolean
  hovered: boolean
  pressed: boolean
  pending: boolean
  state: AccessibilityState | undefined
}) {
  const report = useContext(SplitHalfContext)
  const key = useId()
  const half =
    pending || state?.expanded || state?.busy
      ? "held"
      : pressed
        ? "pressed"
        : hovered
          ? "over"
          : undefined
  useLayoutEffect(() => {
    if (!report || !half) return
    report(key, half)
    return () => report(key, undefined)
  }, [report, key, half])
  useLayoutEffect(() => {
    if (!report || !focused) return
    report(key + "-focus", "focused")
    return () => report(key + "-focus", undefined)
  }, [report, key, focused])
}

/** One half of a split button: it grows and compresses from the seam, which stays where it is. */
export function SplitHalf({
  children,
  edge,
  still,
}: {
  children: React.ReactNode
  /** The half's side of the split; its other side is the seam. */
  edge: "start" | "end"
  still: boolean
}) {
  const [reports, report] = useReports<HalfState>()
  const states = Object.values(reports)
  const state = halfStates.find((name) => states.includes(name))
  const scale = usePressScale(
    !still && state === "pressed",
    !still && state === "over"
  )
  const seamOnRight = (edge === "start") === (useDirection() === "ltr")
  return (
    <SplitHalfContext.Provider value={report}>
      <Animated.View
        style={{
          flexDirection: "row",
          alignItems: "stretch",
          flexShrink: edge === "start" ? 1 : 0,
          transformOrigin: seamOnRight ? "right" : "left",
          transform: [{ scale }],
          // A focus ring lies over the other half. The menu's half otherwise stays on top: it draws the seam.
          zIndex: states.includes("focused") ? 1 : 0,
        }}
      >
        {children}
      </Animated.View>
    </SplitHalfContext.Provider>
  )
}
