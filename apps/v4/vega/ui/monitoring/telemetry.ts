export const minute = 60_000;

export type Span = { name: string; startMs: number; durationMs: number };
export type RequestEvent = {
  id: number;
  time: number;
  service: string;
  operation: string;
  durationMs: number;
  status: number;
  spans?: Span[];
};

export type Snapshot = { name: string; events: RequestEvent[] };
export type TimeRange = 15 | 60 | 360;

export const clockTime = (time: number) => new Date(time).toISOString().slice(11, 16);
export const eventTime = (time: number) => new Date(time).toISOString().slice(11, 19);
export const formatCount = (value: number) => value.toLocaleString("en-US");
export const formatNumber = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDuration(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function parseTime(value: unknown): number {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
  )
    return NaN;
  const calendarDate = value.slice(0, 10);
  const midnight = Date.parse(calendarDate + "T00:00:00Z");
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== calendarDate) return NaN;
  return Date.parse(value);
}

export function readSnapshot(json: string, name: string): Snapshot {
  let rows: unknown;
  try {
    rows = JSON.parse(json);
  } catch {
    throw new Error("The file contains invalid JSON.");
  }
  if (!Array.isArray(rows) || !rows.length) throw new Error("Provide an array with at least one request.");

  const serviceNames = new Set<string>();
  const events = rows.map((row: unknown, index): RequestEvent => {
    const problem = (field: string) => new Error(`Request ${index + 1} has an invalid ${field}.`);
    if (!isRecord(row)) throw problem("record");
    if (!hasText(row.service)) throw problem("service");
    serviceNames.add(row.service.trim());
    if (serviceNames.size > 32) throw new Error("A snapshot can contain up to 32 services.");
    if (!hasText(row.operation)) throw problem("operation");
    const time = parseTime(row.time);
    if (!Number.isFinite(time)) throw problem("timestamp (include a time zone)");
    if (!isDuration(row.durationMs)) throw problem("durationMs");
    if (typeof row.status !== "number" || !Number.isInteger(row.status) || row.status < 100 || row.status > 599)
      throw problem("HTTP status");
    const durationMs = row.durationMs;
    let spans: Span[] | undefined;
    if (row.spans !== undefined) {
      if (!Array.isArray(row.spans)) throw problem("spans array");
      spans = row.spans.map((span: unknown) => {
        if (
          !isRecord(span) ||
          !hasText(span.name) ||
          !isDuration(span.startMs) ||
          !isDuration(span.durationMs) ||
          span.startMs > durationMs ||
          span.durationMs > durationMs ||
          span.startMs + span.durationMs - durationMs > Number.EPSILON * durationMs
        )
          throw problem("span (check its name, offset and duration)");
        return { name: span.name, startMs: span.startMs, durationMs: span.durationMs };
      });
    }
    return {
      id: index,
      time,
      service: row.service.trim(),
      operation: row.operation.trim(),
      durationMs,
      status: row.status,
      spans,
    };
  });
  return { name, events: events.sort((a, b) => b.time - a.time || a.id - b.id) };
}

function measures(events: RequestEvent[]) {
  const sorted = events.map((event) => event.durationMs).sort((a, b) => a - b);
  const failures = events.filter((event) => event.status >= 500).length;
  return {
    count: events.length,
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1] ?? null,
    failures,
    errorRate: events.length ? (failures * 100) / events.length : null,
  };
}

const latencyRule = { metric: "p95", name: "High P95 latency", unit: " ms", threshold: 500, tone: "warning" } as const;
const errorRule = { metric: "errorRate", name: "High server error rate", unit: "%", threshold: 5, tone: "critical" } as const;
type AlertRule = typeof latencyRule | typeof errorRule;
type Measures = ReturnType<typeof measures>;

function isFiring(rule: AlertRule, stats: Measures) {
  const value = stats[rule.metric];
  return value !== null && value >= rule.threshold;
}

function serviceState(stats: Measures) {
  if (!stats.count) return { label: "No data", tone: "neutral" } as const;
  if (isFiring(errorRule, stats)) return { label: "Critical", tone: errorRule.tone } as const;
  if (isFiring(latencyRule, stats)) return { label: "Degraded", tone: latencyRule.tone } as const;
  return { label: "Healthy", tone: "ready" } as const;
}

const latencyBands = [
  { label: "≥ 500 ms", min: 500 },
  { label: "250–<500 ms", min: 250 },
  { label: "100–<250 ms", min: 100 },
  { label: "50–<100 ms", min: 50 },
  { label: "< 50 ms", min: 0 },
];

export function windowData(snapshot: Snapshot, service: string | null, minutes: TimeRange) {
  const end = (Math.floor(snapshot.events[0].time / minute) + 1) * minute;
  const start = end - minutes * minute;
  const services = [...new Set(snapshot.events.map((event) => event.service))].sort();
  const selected = service === null ? services : [service];
  const events = snapshot.events.filter((e) => e.time >= start && (service === null || e.service === service));
  const step = (minutes === 360 ? 10 : 1) * minute;
  const buckets = Array.from({ length: (end - start) / step }, (_, i) => ({
    time: start + i * step,
    events: [] as RequestEvent[],
    byService: new Map<string, RequestEvent[]>(),
  }));
  const byService = new Map<string, RequestEvent[]>();
  for (const event of events) {
    const bucket = buckets[Math.floor((event.time - start) / step)];
    bucket.events.push(event);
    for (const group of [bucket.byService, byService]) {
      const previous = group.get(event.service);
      if (previous) previous.push(event);
      else group.set(event.service, [event]);
    }
  }
  const summary = measures(events);
  const servicesInWindow = selected
    .map((name) => {
      const stats = measures(byService.get(name) ?? []);
      return { name, ...stats, ...serviceState(stats) };
    })
    .sort((a, b) => b.count - a.count);
  const alerts = servicesInWindow
    .flatMap((service) => [latencyRule, errorRule].map((rule) => ({
      ...rule, service: service.name, value: service[rule.metric], firing: isFiring(rule, service),
    })))
    .sort((a, b) => Number(b.firing) - Number(a.firing));
  const states = servicesInWindow.map(({ name }) => {
    const intervals: { start: number; end: number; label: string; tone: ReturnType<typeof serviceState>["tone"] }[] =
      [];
    for (const bucket of buckets) {
      const stats = measures(bucket.byService.get(name) ?? []);
      const state = serviceState(stats);
      const last = intervals.at(-1);
      if (last?.tone === state.tone) last.end = bucket.time + step;
      else intervals.push({ ...state, start: bucket.time, end: bucket.time + step });
    }
    return { label: name, intervals };
  });
  // Group adjacent time buckets so the heatmap stays legible beside the throughput chart.
  const heatStep = Math.ceil(buckets.length / 12) * step;
  const columns = Array.from({ length: Math.ceil((end - start) / heatStep) }, (_, i) =>
    clockTime(start + i * heatStep),
  );
  const heatRows = latencyBands.map(({ label }) => ({ label, values: columns.map(() => 0) }));
  for (const event of events) {
    const band = latencyBands.findIndex(({ min }) => event.durationMs >= min);
    heatRows[band].values[Math.floor((event.time - start) / heatStep)]++;
  }
  return {
    end,
    start,
    step,
    heatStep,
    minutes,
    services,
    events,
    buckets: buckets.map((bucket) => ({
      time: bucket.time,
      ...measures(bucket.events),
      serviceCounts: new Map(Array.from(bucket.byService, ([name, requests]) => [name, requests.length])),
    })),
    alerts,
    summary,
    servicesInWindow,
    states,
    columns,
    heatRows,
  };
}

export type DashboardData = ReturnType<typeof windowData>;
