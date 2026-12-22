import React, { createContext, useContext, useId, useLayoutEffect } from "react"
import type { AccessibilityState, ViewStyle } from "react-native"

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

type Half = "over" | "held"
const SplitHalves = createContext<
  ((key: string, half: Half | undefined) => void) | null
>(null)

/**
 * Lets a half say what it means for its split button: the pointer is over it and it answers, or an open menu or work
 * in progress holds the whole still.
 */
export function useSplitHalf(
  hovered: boolean,
  pending: boolean,
  state: AccessibilityState | undefined
) {
  const report = useContext(SplitHalves)
  const key = useId()
  const half =
    pending || state?.expanded || state?.busy
      ? "held"
      : hovered
        ? "over"
        : undefined
  useLayoutEffect(() => {
    if (!report || !half) return
    report(key, half)
    return () => report(key, undefined)
  }, [report, key, half])
}

/** The halves of a split button, and whether the whole grows. */
export function useSplitHalves() {
  const [reports, report] = useReports<Half>()
  const halves = Object.values(reports)
  return {
    Provider: SplitHalves.Provider,
    report,
    grown: halves.includes("over") && !halves.includes("held"),
  }
}
