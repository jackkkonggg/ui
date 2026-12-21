import React, { useLayoutEffect, useRef } from "react"
import {
  morphPaint,
  morphPaths,
  morphProgress,
  type MorphIconName,
} from "@jackkkonggg/vega-tokens"
import Svg, { Path } from "react-native-svg"

import { useForeground, usePalette } from "./foundations"
import { motion, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

export type { MorphIconName }
export type MorphIconProps = {
  name: MorphIconName
  active: boolean | 0.5
  color?: string
  size?: number
}

/** Keep the icon mounted. Its parent control supplies the accessible name and state. */
export function MorphIcon({ name, active, color, size }: MorphIconProps) {
  const palette = usePalette()
  const foreground = useForeground()
  const tint = color ?? foreground?.color ?? palette.foreground
  const side = size ?? foreground?.iconSize ?? 18
  return (
    <Svg
      accessible={false}
      pointerEvents="none"
      width={side}
      height={side}
      viewBox="0 0 24 24"
      {...morphPaint(name, tint)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <MorphPath key={name} name={name} active={active} />
    </Svg>
  )
}

function MorphPath({ name, active }: Pick<MorphIconProps, "name" | "active">) {
  const reduced = useReducedMotion()
  const target = Number(active)
  const progress = useRef(target)
  const [position, setPosition] = React.useState(target)
  useLayoutEffect(() => {
    const from = progress.current
    if (from === target) return
    function paint(next: number) {
      progress.current = next
      setPosition(next)
    }
    if (reduced || keyboardInput()) {
      paint(target)
      return
    }
    const start = performance.now()
    let frame = requestAnimationFrame(tick)
    function tick() {
      const next = morphProgress(
        from,
        target,
        performance.now() - start,
        motion.snap
      )
      paint(next)
      if (next !== target) frame = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(frame)
  }, [target, reduced])
  return <Path d={morphPaths[name](position)} />
}
