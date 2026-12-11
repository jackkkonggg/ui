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
          <V.Tooltip
            key={side}
            side={side}
            label={label}
            hint="Add to library"
          />
        ) : (
          <V.HoverCard
            key={side}
            side={side}
            label={label}
            framed
            openDelay={100}
          >
            <V.Text type="label">Hover Card</V.Text>
            <V.Text type="body-sm">
              This hover card appears on the {side} side of the trigger.
            </V.Text>
          </V.HoverCard>
        )
      })}
    </DemoRow>
  )
}
export function HoverBasic() {
  return (
    <V.HoverCard label="Hover Here" openDelay={10}>
      <V.Text type="label-strong">@nextjs</V.Text>
      <V.Text type="body-sm">
        The React Framework – created and maintained by @vercel.
      </V.Text>
      <Hint>Joined December 2021</Hint>
    </V.HoverCard>
  )
}
export function SpecialTooltip({ disabled = false }: { disabled?: boolean }) {
  const p = V.usePalette()
  if (disabled)
    return (
      <V.HoverCard
        label="Disabled"
        tooltip
        preferredWidth={200}
        framed={false}
        triggerStyle={{ paddingHorizontal: 0, paddingVertical: 0 }}
        trigger={
          <View pointerEvents="none" accessibilityElementsHidden>
            <V.Button variant="outline" disabled>
              Disabled
            </V.Button>
          </View>
        }
      >
        <V.Text type="caption" style={{ color: p.background }}>
          This feature is currently unavailable
        </V.Text>
      </V.HoverCard>
    )
  return (
    <V.HoverCard
      label="Save changes"
      tooltip
      preferredWidth={126}
      triggerStyle={{
        minHeight: 32,
        width: 32,
        justifyContent: "center",
        paddingHorizontal: 0,
      }}
      trigger={<DemoIcon name="FloppyDisk" />}
    >
      <DemoRow gap={5}>
        <V.Text type="caption" style={{ color: p.background }}>
          Save Changes
        </V.Text>
        <V.Kbd>S</V.Kbd>
      </DemoRow>
    </V.HoverCard>
  )
}
