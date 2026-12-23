import type { ComponentProps } from "react"
import type { ToggleSize, ToggleVariant } from "@jackkkonggg/vega-ui/toggle"

import { Action } from "./action"
import { AnimatedContent } from "./animated-size"
import { controlHeight, controlSizes } from "./controls"
import { Text, textRuns, usePalette } from "./foundations"
import { useControlRadii } from "./radius"

/** A toggle, alone or in a group. Joined items sit closer to their edges. */
export function ToggleFace({
  size,
  variant,
  pressed,
  joined = false,
  numberOfLines,
  style,
  children,
  ...props
}: ComponentProps<typeof Action> & {
  size: ToggleSize
  variant: ToggleVariant
  pressed: boolean
  joined?: boolean
  numberOfLines?: number
}) {
  const radii = useControlRadii()
  const palette = usePalette()
  const { height, padding, font, gap } = controlSizes[size]
  return (
    <Action
      {...props}
      active={pressed}
      hotBackgroundColor={palette.muted}
      accessibilityState={{ selected: pressed }}
      framed={variant === "outline"}
      focusOnPress
      style={{
        minHeight: controlHeight(height),
        minWidth: controlHeight(height),
        paddingHorizontal: joined ? 8 : padding,
        justifyContent: "center",
        borderRadius: radii.md,
        ...style,
      }}
    >
      <AnimatedContent gap={joined ? 4 : gap}>
        {textRuns(children, (run) => (
          <Text
            accessible={false}
            type="label"
            numberOfLines={numberOfLines}
            style={{ fontSize: font }}
          >
            {run}
          </Text>
        ))}
      </AnimatedContent>
    </Action>
  )
}
