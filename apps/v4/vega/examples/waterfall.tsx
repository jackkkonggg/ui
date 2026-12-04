"use client";

import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  type WaterfallData,
} from "../ui/waterfall";

const trace: WaterfallData = [
  {
    value: "play",
    label: "POST /play",
    start: 0,
    duration: 860,
    children: [
      { value: "auth", label: "auth.verify", start: 10, duration: 60 },
      {
        value: "manifest",
        label: "manifest.load",
        start: 80,
        duration: 300,
        children: [
          { value: "catalog", label: "db.query titles", start: 96, duration: 120 },
          { value: "drm", label: "drm.license", start: 230, duration: 140 },
        ],
      },
      {
        value: "stream",
        label: "cdn.firstSegment",
        start: 390,
        duration: 440,
        children: [
          { value: "edge", label: "edge.route", start: 400, duration: 90 },
          { value: "segment", label: "segment.fetch", start: 500, duration: 320 },
        ],
      },
      { value: "metrics", label: "metrics.enqueue", start: 840, duration: 16 },
    ],
  },
];

const milliseconds = { style: "unit", unit: "millisecond", unitDisplay: "narrow" } as const;

export default function WaterfallDemo() {
  return (
    <div data-slot="stack" style={{ width: "min(40rem, 100%)" }}>
      <Waterfall
        aria-label="Playback start trace"
        items={trace}
        defaultExpanded={["play", "manifest"]}
        format={milliseconds}
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>Span</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="Timeline">
            <WaterfallAxis maxTicks={5} />
            <WaterfallMark time={830}>First frame</WaterfallMark>
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {flatten(trace).map((item) => (
          <WaterfallRow key={item.value} value={item.value}>
            <WaterfallRowHeader>
              {item.children && (
                <WaterfallIndicator>
                  <CaretRight aria-hidden weight="bold" />
                </WaterfallIndicator>
              )}
              {item.label}
            </WaterfallRowHeader>
            <WaterfallBar />
          </WaterfallRow>
        ))}
      </Waterfall>
      <p className="type-caption" aria-hidden>
        Dashed line: first frame at 830ms
      </p>
    </div>
  );
}

function flatten(items: WaterfallData): WaterfallData {
  return items.flatMap((item) => [item, ...(item.children ? flatten(item.children) : [])]);
}
