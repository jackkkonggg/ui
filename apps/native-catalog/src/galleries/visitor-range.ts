import type { ChartDatum } from "@jackkkonggg/vega-native"

export const visitorRanges = [
  { value: "90", label: "Last 3 months" },
  { value: "30", label: "Last 30 days" },
  { value: "7", label: "Last 7 days" },
]

export function visitorRange(data: readonly ChartDatum[], days: string) {
  const start = new Date("2024-06-30")
  start.setUTCDate(start.getUTCDate() - Number(days))
  const cutoff = start.toISOString().slice(0, 10)
  return data.filter(({ label }) => label >= cutoff)
}
