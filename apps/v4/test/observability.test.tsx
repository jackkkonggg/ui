import { act, render, screen, within } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { Heatmap } from "../vega/ui/heatmap";
import { Sparkline } from "../vega/ui/sparkline";
import { StateTimeline, type StateTimelineRow } from "../vega/ui/state-timeline";

const rows: StateTimelineRow[] = [{ label: "Gateway", intervals: [
  { start: 15, end: 32, label: "Degraded", tone: "warning" },
  { start: 1, end: 12, label: "Healthy", tone: "ready" },
] }];

function drawnSegments(image: HTMLElement) {
  const path = image.querySelector("path")?.getAttribute("d") ?? "";
  return Array.from(path.matchAll(/([a-z])([^a-z]*)/gi), ([, command, coordinates]) => [
    command, ...coordinates.trim().split(/[\s,]+/).map(Number),
  ]);
}

describe("monitoring visualizations", () => {
  test("a single point and a constant series render without a zero-range scale", () => {
    const { rerender } = render(<Sparkline label="Latency" values={[7]} />);
    const chart = screen.getByRole("img", { name: /Latency. Latest 7, minimum 7, maximum 7/ });
    expect(drawnSegments(chart)).toEqual([["M", 60, 14], ["l", 0, 0]]);
    rerender(<Sparkline label="Latency" values={[7, 7]} />);
    expect(drawnSegments(chart)).toEqual([["M", 2, 14], ["l", 0, 0], ["L", 118, 14]]);
  });

  test("a missing reading keeps its time position and breaks the line", () => {
    const { rerender } = render(<Sparkline label="Traffic" values={[3, NaN, 8, 8]} />);
    const chart = screen.getByRole("img", { name: /Latest 8, minimum 3, maximum 8/ });
    expect(drawnSegments(chart)).toEqual([
      ["M", 2, 26], ["l", 0, 0], ["M", expect.closeTo(79.33, 1), 2], ["l", 0, 0], ["L", 118, 2],
    ]);
    rerender(<Sparkline label="Traffic" values={[]} />);
    expect(screen.getByRole("img", { name: "Traffic. No samples." }).querySelector("path")).toBeNull();
  });

  test("counts, including measured zero and missing samples, have row and column headers", () => {
    render(<Heatmap label="Latency" columns={["09:00", "09:05", "09:10", "09:15"]} rows={[
      { label: "Fast", values: [25, 0, null, Infinity, 1000] },
    ]} />);
    const table = within(screen.getByRole("table", { name: "Latency" }));
    expect(table.getAllByRole("columnheader")).toHaveLength(5);
    expect(table.getByRole("rowheader", { name: "Fast" }).getAttribute("scope")).toBe("row");
    const peak = table.getByRole("cell", { name: "25" });
    expect(peak.style.getPropertyValue("--heatmap-intensity")).toBe("100%");
    expect(table.getByRole("cell", { name: "0" }).hasAttribute("data-missing")).toBe(false);
    expect(table.getAllByRole("cell", { name: "No data" }).every((cell) => cell.hasAttribute("data-missing"))).toBe(true);
  });

  test("clips intervals to the window, represents uncovered time and labels every segment", () => {
    render(<StateTimeline label="Availability" start={10} end={20} formatTime={(t) => `${t}m`} rows={rows} />);
    const segments = within(screen.getByRole("list", { name: "Gateway" })).getAllByRole("listitem");
    expect(segments.map((item) => item.textContent)).toEqual(["Healthy, 10m–12m", "No data, 12m–15m", "Degraded, 15m–20m"]);
    expect(segments.map((item) => item.style.getPropertyValue("--interval-width"))).toEqual(["20%", "30%", "50%"]);
    expect(segments.at(-1)?.getAttribute("data-tone")).toBe("warning");
  });

  test("figures and empty states are readable in server-rendered HTML", () => {
    expect(renderToString(<Sparkline label="Temperature" values={[-5, -2]} />)).toContain("Latest -2, minimum -5, maximum -2");
    expect(renderToString(<Heatmap label="Latency" columns={[]} rows={[]} />)).toContain("No samples");
    expect(renderToString(<StateTimeline label="Health" start={2} end={2} rows={rows} />)).toContain("No intervals");
    const html = renderToString(<StateTimeline label="Health" start={0} end={5} rows={[{ label: "Worker", intervals: [] }]} />);
    expect(html).toContain("No data, 0–5");
  });

  test("an agent can switch both charts to readable text by name", async () => {
    const agent = createAgent();
    render(<>
      <Heatmap label="Latency" columns={["10:00"]} rows={[{ label: "Slow", values: [3] }]} />
      <StateTimeline label="Availability" start={10} end={20} rows={rows} />
    </>);
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const labels = ["Show values for Latency", "Show intervals for Availability"];
    expect(agent.snapshot().map((entry) => entry.label)).toEqual(expect.arrayContaining(labels));
    await act(async () => {
      const result = await agent.act({ steps: labels.map((ref) => ({ ref, action: "toggle" })) });
      expect(result.ok, result.error?.message).toBe(true);
    });
    for (const name of labels) expect(screen.getByRole("button", { name }).getAttribute("aria-pressed")).toBe("true");
  });
});
