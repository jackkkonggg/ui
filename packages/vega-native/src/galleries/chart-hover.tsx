import React from "react"
import {
  Platform,
  requireNativeComponent,
  type NativeSyntheticEvent,
  type ViewProps,
} from "react-native"

type PlotHover = { inside: true; x: number; y: number } | { inside: false }

const TrackingView =
  Platform.OS === "macos"
    ? requireNativeComponent<
        ViewProps & {
          onPlotHover: (event: NativeSyntheticEvent<PlotHover>) => void
        }
      >("VegaChartHover")
    : null

export function ChartHover({
  children,
  onHover,
}: {
  children: React.ReactNode
  onHover: (point: PlotHover) => void
}) {
  if (!TrackingView) return <>{children}</>
  return (
    <TrackingView onPlotHover={(event) => onHover(event.nativeEvent)}>
      {children}
    </TrackingView>
  )
}
