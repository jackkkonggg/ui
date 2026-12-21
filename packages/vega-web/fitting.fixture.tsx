import React, { useState } from "react"
import { Button } from "@jackkkonggg/vega-web/button"
import { ExpandablePanel } from "@jackkkonggg/vega-web/expandable-panel"
import { ToggleCard } from "@jackkkonggg/vega-web/radio-card"
import {
  Select,
  SelectTrigger,
  SelectValue,
} from "@jackkkonggg/vega-web/select"

export function Fitting() {
  const [marked, setMarked] = useState(false)
  return (
    <section style={{ width: 368, margin: 24 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <ToggleCard
          id="filter"
          layout="fit"
          pressed={marked}
          onPressedChange={setMarked}
        >
          {marked && <span>✓</span>} HDR
        </ToggleCard>
        <Select>
          <SelectTrigger id="season">
            <SelectValue
              placeholder={
                marked
                  ? "Specials and behind the scenes with the cast"
                  : "Season 1"
              }
            />
          </SelectTrigger>
        </Select>
      </div>
      <Select>
        <SelectTrigger id="field" layout="fill">
          <SelectValue placeholder="Language" />
        </SelectTrigger>
      </Select>
      {[null, undefined].map((detail, i) => (
        <Button
          key={i}
          size="lg"
          labelSet={{
            layout: "status",
            icon: null,
            value: "Waiting for a connection",
            detail,
          }}
        />
      ))}
      <ExpandablePanel label="Details">
        <div style={{ outline: "2px solid white", height: 96 }}>Episodes</div>
      </ExpandablePanel>
    </section>
  )
}
