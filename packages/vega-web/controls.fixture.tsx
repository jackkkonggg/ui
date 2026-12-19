import * as React from "react"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@jackkkonggg/vega-web/avatar"
import { Button } from "@jackkkonggg/vega-web/button"
import {
  ChartContainer,
  ChartTooltipContent,
} from "@jackkkonggg/vega-web/chart"
import { CopyButton } from "@jackkkonggg/vega-web/copy-button"
import { CountBadge } from "@jackkkonggg/vega-web/count-badge"
import { Facts } from "@jackkkonggg/vega-web/facts"
import { OverflowTooltip } from "@jackkkonggg/vega-web/overflow-tooltip"
import { Progress } from "@jackkkonggg/vega-web/progress"
import { RadioCard, ToggleCard } from "@jackkkonggg/vega-web/radio-card"
import { RadioGroup } from "@jackkkonggg/vega-web/radio-group"
import { Rail } from "@jackkkonggg/vega-web/rail"
import { Skeleton } from "@jackkkonggg/vega-web/skeleton"
import { Switch } from "@jackkkonggg/vega-web/switch"
import { Tabs, TabsList, TabsTrigger } from "@jackkkonggg/vega-web/tabs"

function CopyAction() {
  const [retry, setRetry] = React.useState(false)
  return (
    <CopyButton
      duration={500}
      onCopy={() => {
        if (!retry) throw new Error("Clipboard locked")
        return new Promise<void>((resolve) =>
          window.addEventListener("copied", () => resolve(), { once: true })
        )
      }}
      onError={() => setRetry(true)}
    >
      {({ copy, copied, pending }) => (
        <Button
          id="copy"
          onClick={copy}
          disabled={pending}
          labelSet={{
            labels: ["Copy", "Retry copy", "Copying", "Copied"],
            value: pending
              ? "Copying"
              : copied
                ? "Copied"
                : retry
                  ? "Retry copy"
                  : "Copy",
          }}
        />
      )}
    </CopyButton>
  )
}

export function Controls() {
  const [more, setMore] = React.useState(false)
  return (
    <main className="controls">
      <Tabs defaultValue="home" activation="manual">
        <TabsList
          style={{
            display: "grid",
            width: "100%",
            gridTemplateColumns: "1fr 1.5fr 1fr",
          }}
        >
          <TabsTrigger value="home">Home</TabsTrigger>
          <TabsTrigger value="inbox" disabled={more}>
            Inbox <CountBadge>{more ? "99+" : "1"}</CountBadge>
          </TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
        </TabsList>
      </Tabs>
      <RadioGroup
        defaultValue="small"
        style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
      >
        <RadioCard value="small">Small</RadioCard>
        <RadioCard disabled value="medium">
          Medium
        </RadioCard>
        <RadioCard value="large">Large</RadioCard>
      </RadioGroup>
      <ToggleCard id="toggle" pressed={more} onPressedChange={setMore}>
        Show more
      </ToggleCard>
      <div style={{ display: "flex", gap: 8 }}>
        <CopyAction />
        <Button id="after">Next</Button>
        <Switch />
        <Skeleton id="artwork" className="size-8 rounded-artwork" />
      </div>
      <div className="flex items-center gap-2">
        <Avatar id="profile">
          <AvatarFallback id="monogram">M</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage
            id="portrait"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'/%3E"
            alt="Profile"
          />
        </Avatar>
        <Progress aria-label="Downloaded" className="grow" value={60} />
      </div>
      <OverflowTooltip>
        {({ ref, overflowing }) => (
          <span
            id="name"
            ref={ref}
            data-overflow={overflowing}
            style={{
              display: "block",
              width: 100,
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {more ? "A title that overflows its box" : "Short"}
          </span>
        )}
      </OverflowTooltip>
      <Facts items={["Studio", null, false, "", 0, "2026", "Season finale"]} />
      <ChartContainer
        config={{ buffer: { label: "Buffer" } }}
        className="aspect-auto h-40"
      >
        <div>
          <ChartTooltipContent
            active
            label={0}
            labelFormatter={(value) => <span id="time">{String(value)}</span>}
            payload={[
              {
                graphicalItemId: "buffer",
                dataKey: "buffer",
                name: "Buffer",
                value: 0,
              },
            ]}
          />
        </div>
      </ChartContainer>
      <Rail
        rows={2}
        items={Array.from({ length: 12 }, (_, i) => String(i))}
        itemKey={(item) => item}
        renderItem={(item) => <button data-poster>{item}</button>}
        dashes={[{}, {}]}
        pageLabel={(page) => "Page " + page}
        renderHeader={(pager) => pager}
      />
    </main>
  )
}
