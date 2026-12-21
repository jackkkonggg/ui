import React, { createContext, useContext, useLayoutEffect } from "react"
import type { ViewStyle } from "react-native"

type Edge = {
  index: number
  vertical: boolean
  previousActive: boolean
  nextOutlined: boolean
  report: (index: number, active: boolean | undefined) => void
}
export const JoinedEdge = createContext<Edge | null>(null)

export function useJoinedEdges() {
  const [outlined, setOutlined] = React.useState<Record<number, boolean>>({})
  const report = React.useCallback(
    (index: number, active: boolean | undefined) => {
      setOutlined((current) => {
        if (current[index] === active) return current
        const next = { ...current }
        if (active === undefined) delete next[index]
        else next[index] = active
        return next
      })
    },
    []
  )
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
    report(index, active)
    return () => report(index, undefined)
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
