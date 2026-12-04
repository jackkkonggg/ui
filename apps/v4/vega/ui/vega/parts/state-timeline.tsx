import { renderElement, type PartProps } from "@ui-sdk/react/primitive";
import type { CSSProperties } from "react";
import { Toggle } from "./toggle";

export type StateInterval = {
  start: number;
  end: number;
  label: string;
  tone: "ready" | "warning" | "critical" | "neutral";
};

export type StateTimelineRow = { label: string; intervals: readonly StateInterval[] };

export type StateTimelineProps = Omit<PartProps<"figure">, "children"> & {
  label: string;
  start: number;
  end: number;
  rows: readonly StateTimelineRow[];
  formatTime?: (time: number) => string;
};

function visibleIntervals(intervals: readonly StateInterval[], start: number, end: number) {
  const segments: StateInterval[] = [];
  let cursor = start;

  function addGap(until: number) {
    if (cursor < until) segments.push({ start: cursor, end: until, tone: "neutral", label: "No data" });
  }
  for (const interval of [...intervals].sort((a, b) => a.start - b.start)) {
    if (!Number.isFinite(interval.start) || !Number.isFinite(interval.end)) continue;
    const from = Math.max(cursor, interval.start);
    const to = Math.min(end, interval.end);
    if (to <= from) continue;
    addGap(from);
    segments.push({ ...interval, start: from, end: to });
    cursor = to;
  }
  addGap(end);
  return segments;
}

export function StateTimeline({ label, start, end, rows, formatTime = String, render, ...props }: StateTimelineProps) {
  const duration = end - start;
  const valid = Number.isFinite(duration) && duration > 0 && rows.length > 0;
  const visible = valid ? rows.map((row) => ({ label: row.label, intervals: visibleIntervals(row.intervals, start, end) })) : [];
  const legend = new Map<string, StateInterval["tone"]>();
  for (const row of visible) {
    for (const interval of row.intervals) legend.set(interval.label, interval.tone);
  }

  const children = visible.length === 0 ? <p>No intervals</p> : <>
    <dl data-slot="state-timeline-rows">
      {visible.map((row) => (
        <div key={row.label} data-slot="state-timeline-row">
          <dt>{row.label}</dt>
          <dd>
            <ul aria-label={row.label}>
              {row.intervals.map((interval) => {
                const description = `${interval.label}, ${formatTime(interval.start)}–${formatTime(interval.end)}`;
                const geometry = {
                  "--interval-start": `${((interval.start - start) / duration) * 100}%`,
                  "--interval-width": `${((interval.end - interval.start) / duration) * 100}%`,
                } as CSSProperties;
                return (
                  <li key={interval.start} data-tone={interval.tone} style={geometry} title={description}>
                    <span>{description}</span>
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
    <div data-slot="state-timeline-axis" aria-hidden="true"><span>{formatTime(start)}</span><span>{formatTime(end)}</span></div>
    <div data-slot="state-timeline-footer">
      <ul aria-label="State legend">{Array.from(legend, ([name, tone]) => <li key={name} data-tone={tone}>{name}</li>)}</ul>
      <Toggle size="sm" variant="ghost" aria-label={`Show intervals for ${label}`}>Show intervals</Toggle>
    </div>
  </>;

  return renderElement("figure", { "data-slot": "state-timeline", "aria-label": label, ...props, children }, render);
}
