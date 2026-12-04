import { minute, type RequestEvent, type Snapshot } from "./telemetry";

const services = [
  { name: "api-gateway", operation: "GET /api/feed", base: 68, latency: 44, work: "upstream.fetch" },
  { name: "payments", operation: "POST /payments", base: 40, latency: 104, work: "ledger.commit" },
  { name: "catalog", operation: "GET /catalog", base: 27, latency: 36, work: "cache.lookup" },
];

export function sampleSnapshot(): Snapshot {
  const end = Date.UTC(2026, 5, 18, 16);
  const events: RequestEvent[] = [];
  let seed = 1729;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let m = 0; m < 360; m++) {
    services.forEach((service, index) => {
      const wave = Math.sin(m * 0.2 + index) * 0.16 + Math.sin(m * 0.62 + index) * 0.09;
      const surge = Math.exp(-Math.pow((m - 342) / 5, 2));
      const count = Math.round(service.base * (1 + wave + surge * 0.6 + random() * 0.18));
      for (let i = 0; i < count; i++) {
        const slow = service.name === "payments" && m % 90 >= 71 && m % 90 < 83;
        const status = random() < (slow ? 0.22 : 0.002) ? 503 : 200;
        const durationMs = Math.round(service.latency * (0.4 + random() ** 2 * 2.6) + (slow ? random() * 760 : 0));
        const traced = i === 0 || (status >= 500 && i % 10 === 0);
        events.push({
          id: events.length,
          time: end - (360 - m) * minute + Math.floor((i * minute) / count),
          service: service.name,
          operation: service.operation,
          durationMs,
          status,
          spans: traced
            ? [
                { name: "auth.verify", startMs: 0, durationMs: Math.floor(durationMs * 0.12) },
                {
                  name: service.work,
                  startMs: Math.floor(durationMs * 0.15),
                  durationMs: Math.floor(durationMs * 0.73),
                },
                {
                  name: "response.write",
                  startMs: Math.floor(durationMs * 0.9),
                  durationMs: Math.floor(durationMs * 0.1),
                },
              ]
            : undefined,
        });
      }
    });
  }
  return { name: "Sample snapshot", events: events.sort((a, b) => b.time - a.time || a.id - b.id) };
}
