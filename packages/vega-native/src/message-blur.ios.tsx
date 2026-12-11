import { Animated, requireNativeComponent, type ViewProps } from "react-native"

const Surface = requireNativeComponent<ViewProps & { blurRadius: number }>(
  "VegaMessageBlur"
)
export const MessageBlur = Animated.createAnimatedComponent(Surface)
