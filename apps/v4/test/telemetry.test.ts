import { expect, it } from "vitest";
import { minute, readSnapshot, windowData } from "../vega/ui/monitoring/telemetry";

const request = {
  time: "2026-06-18T16:00:00Z",
  service: "gateway",
  operation: "GET /feed",
  durationMs: 32,
  status: 200,
};

it("anchors every view to the latest request and keeps the same window when a service has no traffic", () => {
  const snapshot = readSnapshot(
    JSON.stringify([
      { ...request, time: "2026-06-18T15:45:59Z", service: "outside" },
      { ...request, time: "2026-06-18T15:46:00Z", status: 503, durationMs: 500 },
      { ...request, time: "2026-06-18T18:00:00+02:00", durationMs: 50 },
    ]),
    "requests.json",
  );
  const data = windowData(snapshot, null, 15);
  expect(data.start).toBe(Date.UTC(2026, 5, 18, 15, 46));
  expect(data.end - data.start).toBe(15 * minute);
  expect(data.events.map((e) => e.id)).toEqual([2, 1]);
  expect(data.summary).toEqual({ count: 2, failures: 1, errorRate: 50, p95: 500 });
  expect(data.heatRows.map((band) => band.values.reduce((a, b) => a + b, 0))).toEqual([1, 0, 0, 1, 0]);
  expect(data.states.find((s) => s.label === "gateway")?.intervals.map((i) => i.label)).toEqual([
    "Critical",
    "No data",
    "Healthy",
  ]);
  const empty = windowData(snapshot, "outside", 15);
  expect(empty.start).toBe(data.start);
  expect(empty.summary).toEqual({ count: 0, failures: 0, errorRate: null, p95: null });
  expect(empty.states[0].intervals).toEqual([
    { start: empty.start, end: empty.end, label: "No data", tone: "neutral" },
  ]);
});

it("uses nearest-rank P95 and evaluates both alert boundaries independently", () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({
    ...request,
    durationMs: i < 18 ? 100 : i === 18 ? 500 : 1500,
    status: i === 0 ? 500 : 404,
  }));
  const data = windowData(readSnapshot(JSON.stringify(rows), "percentiles.json"), "gateway", 60);
  expect(data.summary).toMatchObject({ errorRate: 5, p95: 500 });
  expect(data.alerts.map(({ firing }) => firing)).toEqual([true, true]);
  expect(data.servicesInWindow[0].label).toBe("Critical");
});

it("uses the same alert thresholds for current health and state history", () => {
  const snapshot = readSnapshot(JSON.stringify([
    { ...request, service: "fast", durationMs: 499 },
    { ...request, service: "slow", durationMs: 500 },
    { ...request, service: "failed", durationMs: 1, status: 503 },
    { ...request, service: "absent", time: "2026-06-18T14:00:00Z" },
  ]), "health.json");
  const data = windowData(snapshot, null, 15);
  const expected = ["Critical", "Healthy", "Degraded", "No data"];
  expect(data.servicesInWindow.map((service) => service.name)).toEqual(["failed", "fast", "slow", "absent"]);
  expect(data.servicesInWindow.map((service) => service.label)).toEqual(expected);
  expect(data.states.map((row) => row.intervals.at(-1)?.label)).toEqual(expected);
  expect(data.alerts.filter((rule) => rule.firing).map((rule) => [rule.service, rule.name])).toEqual([
    ["failed", "High server error rate"], ["slow", "High P95 latency"],
  ]);
  expect(data.alerts.filter((rule) => rule.service === "absent").map((rule) => rule.value)).toEqual([null, null]);
});

it("preserves imported span offsets and rejects malformed records without coercing them", () => {
  const spans = [{ name: "cache.get", startMs: 20, durationMs: 12 }];
  expect(readSnapshot(JSON.stringify([{ ...request, spans }]), "request.json").events[0].spans).toEqual(spans);
  for (const overrides of [
    { time: "2026-06-18T15:59:00" },
    { time: "2026-02-29T12:00:00Z" },
    { time: "2024-02-30T12:00:00Z" },
    { durationMs: -1 },
    { status: "503" },
    { spans: [{ ...spans[0], durationMs: 13 }] },
  ]) {
    expect(() => readSnapshot(JSON.stringify([request, { ...request, ...overrides }]), "bad.json")).toThrow(
      "Request 2",
    );
  }
  expect(() => readSnapshot("[]", "empty.json")).toThrow("at least one");
});

it("accepts a leap-day request with an offset and millisecond fractions at the span boundary", () => {
  const record = {
    ...request,
    time: "2024-02-29T00:00:00+01:00",
    durationMs: 0.3,
    spans: [{ name: "lookup", startMs: 0.1, durationMs: 0.2 }],
  };
  const [event] = readSnapshot(JSON.stringify([record]), "leap.json").events;
  expect(event.time).toBe(Date.UTC(2024, 1, 28, 23));
  expect(event.spans).toEqual(record.spans);
});
