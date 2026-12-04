import { MonitoringWorkspace } from "@/vega/ui/monitoring/workspace"

export const metadata = {
  title: "Monitoring workspace",
  description: "Explore service activity, logs, traces and alerts with Vega components.",
}

export default function MonitoringPage() {
  return (
    <article className="monitoring-page">
      <h1>Monitoring workspace</h1>
      <MonitoringWorkspace />
    </article>
  )
}
