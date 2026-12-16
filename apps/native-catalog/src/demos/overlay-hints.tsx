import React from "react"
import * as V from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { DemoIcon, DemoRow, Hint } from "./layout"

const sides = ["left", "top", "bottom", "right"] as const
export function HoverSides({ tooltip = false }: { tooltip?: boolean }) {
  return (
    <DemoRow>
      {sides.map((side) => {
        const label = side[0].toUpperCase() + side.slice(1)
        return tooltip ? (
          <V.Tooltip key={side}>
            <V.TooltipTrigger>{label}</V.TooltipTrigger>
            <V.TooltipContent side={side}>Add to library</V.TooltipContent>
          </V.Tooltip>
        ) : (
          <V.HoverCard key={side} delay={100}>
            <V.HoverCardTrigger framed>{label}</V.HoverCardTrigger>
            <V.HoverCardContent side={side}>
              <V.Text type="label">Hover Card</V.Text>
              <V.Text type="body-sm">
                This hover card appears on the {side} side of the trigger.
              </V.Text>
            </V.HoverCardContent>
          </V.HoverCard>
        )
      })}
    </DemoRow>
  )
}
export function HoverBasic() {
  return (
    <V.HoverCard delay={10}>
      <V.HoverCardTrigger>Hover Here</V.HoverCardTrigger>
      <V.HoverCardContent>
        <V.Text type="label-strong">@nextjs</V.Text>
        <V.Text type="body-sm">
          The React Framework – created and maintained by @vercel.
        </V.Text>
        <Hint>Joined December 2021</Hint>
      </V.HoverCardContent>
    </V.HoverCard>
  )
}
export function SpecialTooltip({ disabled = false }: { disabled?: boolean }) {
  if (disabled)
    return (
      <V.Tooltip>
        <V.TooltipTrigger
          aria-label="Disabled"
          framed={false}
          style={{ paddingHorizontal: 0, paddingVertical: 0 }}
        >
          <View pointerEvents="none" accessibilityElementsHidden>
            <V.Button variant="outline" disabled>
              Disabled
            </V.Button>
          </View>
        </V.TooltipTrigger>
        <V.TooltipContent preferredWidth={200}>
          This feature is currently unavailable
        </V.TooltipContent>
      </V.Tooltip>
    )
  return (
    <V.Tooltip>
      <V.TooltipTrigger
        aria-label="Save changes"
        style={{
          minHeight: 32,
          width: 32,
          justifyContent: "center",
          paddingHorizontal: 0,
        }}
      >
        <DemoIcon name="FloppyDisk" />
      </V.TooltipTrigger>
      <V.TooltipContent preferredWidth={126}>
        <DemoRow gap={5}>
          <V.Text type="caption">Save Changes</V.Text>
          <V.Kbd>S</V.Kbd>
        </DemoRow>
      </V.TooltipContent>
    </V.Tooltip>
  )
}
