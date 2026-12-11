import React, { useEffect, useRef, useState } from "react"
import { colors, type TypeRole } from "@jackkkonggg/vega-tokens"
import {
  I18nManager,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg"

import { nativeTextStyle, Text, usePalette } from "./foundations"
import { useMotionLoop, useReducedMotion } from "./motion"

type ShimmerTextProps = {
  children: string
  color?: string
  type?: TypeRole
  fontSize?: number
  accessible?: boolean
}

export function ShimmerText({
  children,
  color,
  type = "body-sm",
  fontSize,
  accessible = true,
}: ShimmerTextProps) {
  const p = usePalette()
  const { width, fontScale } = useWindowDimensions()
  const metrics = nativeTextStyle(type, width)
  const base = color ?? p["muted-foreground"]
  const reduced = useReducedMotion()
  const phase = useMotionLoop(2000)
  const gradient = useRef<LinearGradient>(null)
  const [line, setLine] = useState({ text: "", width: 0, baseline: 0 })
  const [available, resize] = useState(0)
  // AppKit and UIKit own text layout. Keep their truncation when the line doesn't fit.
  const paint =
    !reduced &&
    line.text === children &&
    line.width > 0 &&
    line.width <= available + 1
  const spread = 40 + (fontSize ?? metrics.fontSize) * 1.5
  useEffect(() => {
    if (!paint) return
    const sub = phase.addListener(({ value }) => {
      const progress = I18nManager.isRTL ? 1 - value : value
      const center = -spread + progress * (line.width + 2 * spread)
      gradient.current?.setNativeProps({
        x1: center - spread,
        x2: center + spread,
      })
    })
    return () => phase.removeListener(sub)
  }, [phase, paint, spread, line.width])
  return (
    <View
      accessible={accessible}
      accessibilityRole="text"
      accessibilityLabel={accessible ? children : undefined}
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
      style={{ maxWidth: "100%", flexShrink: 1 }}
    >
      <Text
        type={type}
        accessible={false}
        numberOfLines={1}
        style={{
          color: paint ? "transparent" : base,
          fontSize: fontSize ?? metrics.fontSize,
        }}
        onTextLayout={(e) => {
          const l = e.nativeEvent.lines[0]
          if (!l) return
          setLine((old) =>
            old.text === l.text &&
            old.width === l.width &&
            old.baseline === l.y + l.ascender
              ? old
              : { text: l.text, width: l.width, baseline: l.y + l.ascender }
          )
        }}
      >
        {children}
      </Text>
      {paint && (
        <View
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFill}
        >
          <Svg width="100%" height="100%" accessible={false}>
            <Defs>
              <LinearGradient
                id="shine"
                ref={gradient}
                gradientUnits="userSpaceOnUse"
                x1={-2 * spread}
                x2={0}
                y1={0}
                y2={2 * spread * Math.tan(Math.PI / 9)}
              >
                <Stop offset="0" stopColor={base} />
                <Stop
                  offset=".5"
                  stopColor={p === colors.dark ? "#ffffff" : base}
                  stopOpacity={p === colors.dark ? 1 : 0.2}
                />
                <Stop offset="1" stopColor={base} />
              </LinearGradient>
            </Defs>
            <SvgText
              x={0}
              y={line.baseline}
              fill="url(#shine)"
              fontFamily={metrics.fontFamily}
              fontSize={(fontSize ?? metrics.fontSize) * fontScale}
              fontWeight={metrics.fontWeight}
              letterSpacing={metrics.letterSpacing * fontScale}
            >
              {children}
            </SvgText>
          </Svg>
        </View>
      )}
    </View>
  )
}
