import React from "react"
import { usePalette } from "@jackkkonggg/vega-native"
import { colors } from "@jackkkonggg/vega-tokens"
import { StyleSheet, View } from "react-native"
import Svg, { Defs, G, LinearGradient, Rect, Stop } from "react-native-svg"

import shapes from "./rail-shapes.json"

// These are the fixed 320pt skeleton cards on either side of the web gallery.
const columns: (keyof typeof shapes)[][] = [
  ["history", "balance", "dividend", "threshold"],
  ["elements", "savings", "milestone", "threshold", "access"],
  ["milestone", "threshold", "access", "qr", "transfer", "payments", "track"],
  ["qr", "transfer", "payments", "track", "analytics", "alerts", "power"],
]

export function GalleryBackdrop({ width }: { width: number }) {
  const p = usePalette()
  const dark = p === colors.dark
  const fadeHeight = width >= 1280 ? 256 : width >= 1024 ? 320 : 192
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {!dark && (
        <Svg width={width} height={480} viewBox={`0 0 ${width} 480`}>
          <Defs>
            <LinearGradient
              id="top"
              gradientUnits="userSpaceOnUse"
              x1={0}
              x2={0}
              y1={0}
              y2={480}
            >
              <Stop offset="0" stopColor={p.background} />
              <Stop offset={0.5} stopColor={p.muted} />
              <Stop offset="1" stopColor={p.muted} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={480} fill="url(#top)" />
        </Svg>
      )}
      {width >= 2200 && (
        <View style={[StyleSheet.absoluteFill, { top: 48 }]}>
          <Svg width="100%" height="100%">
            {columns.map((column, index) => {
              let y = 0
              const x = width / 2 + [-1670, -1310, 990, 1350][index]
              return (
                <G key={index} transform={`translate(${x}, 0)`} opacity={0.5}>
                  {column.map((name) => {
                    const card = shapes[name]
                    const top = y
                    y += card.height + 40
                    return (
                      <G key={name} transform={`translate(0, ${top})`}>
                        <Rect
                          width={320}
                          height={card.height}
                          rx={8}
                          fill={p.card}
                          stroke={p.border}
                        />
                        {card.shapes.map(([left, row, w, h, radius], i) => (
                          <Rect
                            key={i}
                            x={left}
                            y={row}
                            width={w}
                            height={h}
                            rx={Math.min(radius, h / 2, w / 2)}
                            fill={p.muted}
                          />
                        ))}
                      </G>
                    )
                  })}
                </G>
              )
            })}
          </Svg>
        </View>
      )}
      <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
        <Svg width="100%" height={fadeHeight}>
          <Defs>
            <LinearGradient id="bottom" x1="0%" x2="0%" y1="0%" y2="100%">
              <Stop
                offset="0"
                stopColor={dark ? p.background : p.muted}
                stopOpacity={0}
              />
              <Stop
                offset={0.5}
                stopColor={dark ? p.background : p.muted}
                stopOpacity={0.8}
              />
              <Stop offset="1" stopColor={p.background} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#bottom)" />
        </Svg>
      </View>
    </View>
  )
}
