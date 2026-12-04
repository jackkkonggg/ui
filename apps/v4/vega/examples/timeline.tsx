"use client";

import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { Button } from "../ui/button";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  type TimelineStatus,
} from "../ui/timeline";
import { useState } from "react";

const steps = [
  { value: "ordered", title: "Ordered", dateTime: "2026-11-01", time: "Nov 1", description: "Your rental is confirmed." },
  { value: "encoded", title: "Encoded", dateTime: "2026-11-02", time: "Nov 2", description: "4K HDR and stereo mixes are ready." },
  { value: "downloading", title: "Downloading", dateTime: "2026-11-03", time: "Nov 3", description: "Saving to this device for offline viewing." },
  { value: "ready", title: "Ready to watch", dateTime: "2026-11-03", time: "Nov 3", description: "Available for 48 hours once you press play." },
];

function statusOf(index: number, current: number): TimelineStatus {
  if (index < current) return "complete";
  return index === current ? "current" : "upcoming";
}

export default function TimelineDemo() {
  const [current, setCurrent] = useState(2);
  const finished = current >= steps.length;

  return (
    <div data-slot="stack" style={{ width: "min(22rem, 100%)" }}>
      <Timeline aria-label="Download progress">
        {steps.map((step, index) => {
          const status = statusOf(index, current);
          return (
            <TimelineItem key={step.value} value={step.value} status={status}>
              <TimelineMarker>
                <Check aria-hidden weight="bold" />
              </TimelineMarker>
              <TimelineConnector />
              <TimelineTitle>
                {step.title}
                {status === "current" && <span data-slot="visually-hidden">, in progress</span>}
                {status === "complete" && <span data-slot="visually-hidden">, done</span>}
              </TimelineTitle>
              <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime>
              <TimelineDescription>{step.description}</TimelineDescription>
            </TimelineItem>
          );
        })}
      </Timeline>
      <div data-slot="row">
        <Button size="sm" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>
          Back
        </Button>
        <Button size="sm" variant="solid" disabled={finished} onClick={() => setCurrent((value) => value + 1)}>
          Advance
        </Button>
      </div>
    </div>
  );
}
