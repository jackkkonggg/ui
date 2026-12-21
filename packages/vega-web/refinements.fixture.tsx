import React from "react"
import { useState } from "react"
import { AdaptivePopover } from "@jackkkonggg/vega-web/adaptive-popover"
import {
  AnimatedSize,
  Button,
  ProgressButton,
} from "@jackkkonggg/vega-web/button"
import { ActionGroup, ButtonGroup } from "@jackkkonggg/vega-web/button-group"
import { ExpandablePanel } from "@jackkkonggg/vega-web/expandable-panel"
import { Input } from "@jackkkonggg/vega-web/input"
import { MorphIcon } from "@jackkkonggg/vega-web/morph-icon"
import { RadioCard } from "@jackkkonggg/vega-web/radio-card"
import { RadioGroup } from "@jackkkonggg/vega-web/radio-group"
import {
  Select,
  SelectTrigger,
  SelectValue,
} from "@jackkkonggg/vega-web/select"
import { SelectionIndicator } from "@jackkkonggg/vega-web/selection-indicator"
import { Tabs, TabsList, TabsTrigger } from "@jackkkonggg/vega-web/tabs"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@jackkkonggg/vega-web/toggle-group"

export function Refinements() {
  const [large, setLarge] = useState(false)
  return (
    <section
      style={{
        padding: 24,
        background: "var(--background)",
        color: "var(--foreground)",
        minHeight: "100vh",
      }}
    >
      <ActionGroup>
        <Button size="lg" onClick={() => setLarge(!large)}>
          Resize
        </Button>
        <AnimatedSize>
          <span
            style={{
              display: "block",
              width: large ? 152 : 48,
              height: large ? 80 : 32,
              background: "var(--accent)",
            }}
          />
        </AnimatedSize>
        <ProgressButton
          size="lg"
          progress={large ? 1 : 0.5}
          variant="secondary"
        >
          Download
        </ProgressButton>
        <Button size="icon-lg" variant="secondary" aria-label="Add">
          <MorphIcon name="plus-close" active={large} />
        </Button>
      </ActionGroup>
      <div style={{ position: "relative", padding: 12, marginBlock: 16 }}>
        <SelectionIndicator selected={!large} />
        English
      </div>
      <ButtonGroup>
        {["First", "Second", "Third"].map((name) => (
          <Button key={name} variant="outline">
            {name}
          </Button>
        ))}
      </ButtonGroup>
      <ToggleGroup size="sm" spacing={0} variant="outline" aria-label="View">
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
      </ToggleGroup>
      <ExpandablePanel label="Details">Available offline</ExpandablePanel>
      <ActionGroup>
        {[false, true].map((compact) => (
          <AdaptivePopover
            key={String(compact)}
            compact={compact}
            title="Audio"
            trigger={<Button>{compact ? "Compact" : "Desktop"}</Button>}
          >
            Original language
          </AdaptivePopover>
        ))}
      </ActionGroup>
      <ActionGroup wrap id="peers">
        <Input style={{ width: 120 }} placeholder="Search" />
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
        </Select>
        <Button disabled={large}>{large ? "Pending…" : "Save"}</Button>
        <Button size="icon">
          <MorphIcon name="plus-close" active={large} />
        </Button>
        <RadioGroup defaultValue="any" style={{ width: 80 }}>
          <RadioCard value="any">Any</RadioCard>
        </RadioGroup>
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <ToggleGroup spacing={0}>
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
        </ToggleGroup>
      </ActionGroup>
    </section>
  )
}
