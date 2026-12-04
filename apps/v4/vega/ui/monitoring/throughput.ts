import { chartPalettes } from "../chart";
import { clockTime, minute, type DashboardData } from "./telemetry";

type ThroughputPoint = { time: string; [series: `s${number}`]: number };

export function requestThroughput({ services, servicesInWindow, buckets, step }: DashboardData) {
  const hues = chartPalettes.hues;
  const series = servicesInWindow.slice(0, 3).map(({ name }, i) => ({
    dataKey: `s${i}` as const,
    label: name,
    color: hues[services.indexOf(name) % hues.length].color,
    members: [name],
  }));
  const others = servicesInWindow.slice(series.length);
  if (others.length) {
    const unused = hues.find((hue) => series.every((group) => group.color !== hue.color))!;
    series.push({
      dataKey: `s${series.length}`,
      label: "Other services (combined)",
      color: unused.color,
      members: others.map(({ name }) => name),
    });
  }

  const points = buckets.map(({ time, serviceCounts }) => {
    const point: ThroughputPoint = { time: clockTime(time) };
    for (const group of series) {
      const count = group.members.reduce((sum, name) => sum + (serviceCounts.get(name) ?? 0), 0);
      point[group.dataKey] = count * minute / step;
    }
    return point;
  });
  return { series, points };
}
