import React from "react"
import { usePalette } from "@jackkkonggg/vega-native"
import Svg, { Path } from "react-native-svg"

import { glyphs } from "./registry.generated"

export function Glyph({
  name,
  size = 17,
  color,
}: {
  name: string
  size?: number
  color?: string
}) {
  const p = usePalette()
  const paths = glyphs[name as keyof typeof glyphs] ?? glyphs.File
  return (
    <Svg accessible={false} width={size} height={size} viewBox="0 0 256 256">
      {paths.map((d, i) => (
        <Path key={i} d={d} fill={color ?? p.foreground} />
      ))}
    </Svg>
  )
}
