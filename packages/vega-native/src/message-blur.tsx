import React from "react"
import { Animated, type ViewProps } from "react-native"

import { OverlayBackground } from "./overlay-background"

const Boundary = Animated.createAnimatedComponent(OverlayBackground)
export function MessageBlur(
  props: Animated.AnimatedProps<ViewProps & { blurRadius: number }>
) {
  return <Boundary {...props} covered={false} />
}
