import React from "react"
import { useForeground, usePalette } from "@jackkkonggg/vega-native"
import Svg, { Path } from "react-native-svg"

import { glyphs } from "./registry.generated"

export function Glyph({
  name,
  size,
  color,
}: {
  name: string
  size?: number
  color?: string
}) {
  const p = usePalette()
  const foreground = useForeground()
  const side = size ?? foreground?.iconSize ?? 17
  const paths = glyphs[name as keyof typeof glyphs] ?? glyphs.File
  return (
    <Svg accessible={false} width={side} height={side} viewBox="0 0 256 256">
      {paths.map((d, i) => (
        <Path key={i} d={d} fill={color ?? foreground?.color ?? p.foreground} />
      ))}
    </Svg>
  )
}
