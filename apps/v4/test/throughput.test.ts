import { expect, it } from "vitest";
import { readSnapshot, windowData } from "../vega/ui/monitoring/telemetry";
import { requestThroughput } from "../vega/ui/monitoring/throughput";

it("keeps service hues across rankings and filters and combines the remaining requests per minute", () => {
  const rows = ["c", "e", "c", "a", "c", "b", "e", "d"].map((service) => ({
    time: "2026-06-18T16:00:00Z", service, operation: "GET /", durationMs: 10, status: 200,
  }));
  const older = { ...rows[0], service: "a", time: "2026-06-18T14:00:00Z" };
  rows.push(older, older, older);
  const snapshot = readSnapshot(JSON.stringify(rows), "five-services.json");
  const all = requestThroughput(windowData(snapshot, null, 360));
  expect(all.series.map(({ label, color }) => [label, color])).toEqual([
    ["a", "var(--vega-color-chart-1)"],
    ["c", "var(--vega-color-chart-3)"],
    ["e", "var(--vega-color-chart-5)"],
    ["Other services (combined)", "var(--vega-color-chart-2)"],
  ]);
  const last = all.points.at(-1)!;
  expect(all.series.map(({ dataKey }) => last[dataKey])).toEqual([0.1, 0.3, 0.2, 0.2]);

  const recent = requestThroughput(windowData(snapshot, null, 15));
  expect(recent.series[0]).toMatchObject({ label: "c", color: "var(--vega-color-chart-3)" });

  const filtered = requestThroughput(windowData(snapshot, "e", 15));
  expect(filtered.series).toHaveLength(1);
  const [service] = filtered.series;
  expect(service).toMatchObject({ label: "e", color: "var(--vega-color-chart-5)" });
  expect(filtered.points.at(-1)?.[service.dataKey]).toBe(2);
});
