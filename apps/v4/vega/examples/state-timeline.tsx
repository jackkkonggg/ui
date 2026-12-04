import { StateTimeline, type StateTimelineRow } from "../ui/state-timeline";

const rows: StateTimelineRow[] = [
  { label: "API gateway", intervals: [
    { start: 0, end: 22, label: "Healthy", tone: "ready" },
    { start: 22, end: 36, label: "Degraded", tone: "warning" },
    { start: 36, end: 60, label: "Healthy", tone: "ready" },
  ] },
  { label: "Database", intervals: [
    { start: 0, end: 26, label: "Healthy", tone: "ready" },
    { start: 26, end: 33, label: "Down", tone: "critical" },
    { start: 33, end: 60, label: "Healthy", tone: "ready" },
  ] },
  { label: "Worker", intervals: [{ start: 0, end: 60, label: "Healthy", tone: "ready" }] },
];

export default function StateTimelineDemo() {
  return (
    <StateTimeline
      label="Service health in the last hour"
      start={0}
      end={60}
      formatTime={(minute) => `${minute}m`}
      rows={rows}
      data-part-demo="wide"
    />
  );
}
