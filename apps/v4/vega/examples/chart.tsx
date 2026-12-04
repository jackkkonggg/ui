"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegendContent, ChartTooltipContent, type ChartConfig } from "../ui/chart";

const week = [
  { day: "Mon", films: 1.5, series: 0.8 },
  { day: "Tue", films: 0, series: 1.6 },
  { day: "Wed", films: 0.6, series: 2.1 },
  { day: "Thu", films: 2.2, series: 0.9 },
  { day: "Fri", films: 2.8, series: 1.2 },
  { day: "Sat", films: 3.4, series: 2.6 },
  { day: "Sun", films: 1.9, series: 3.1 },
];

const config = {
  films: { label: "Films" },
  series: { label: "Series" },
} satisfies ChartConfig;

const downloads = [
  { time: "18:00", success: 12, failure: 0 },
  { time: "18:10", success: 15, failure: 1 },
  { time: "18:20", success: 9, failure: 0 },
  { time: "18:30", success: 14, failure: 3 },
  { time: "18:40", success: 17, failure: 0 },
  { time: "18:50", success: 11, failure: 2 },
  { time: "19:00", success: 16, failure: 0 },
  { time: "19:10", success: 6, failure: 0 },
];

const status = {
  success: { label: "Downloaded" },
  failure: { label: "Failed", color: "var(--vega-color-tone-critical)" },
} satisfies ChartConfig;

export default function ChartDemo() {
  return (
    <div data-slot="stack" data-part-demo="wide">
      <ChartContainer config={config} role="img" aria-label="Hours watched this week">
        <ResponsiveContainer initialDimension={{ width: 480, height: 270 }}>
          <BarChart data={week}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={40} unit="h" allowDecimals={false} />
            <Tooltip content={<ChartTooltipContent />} />
            <Legend content={<ChartLegendContent />} />
            <Bar dataKey="films" fill="var(--color-films)" />
            <Bar dataKey="series" fill="var(--color-series)" />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
      <ChartContainer config={status} palette="mono" role="img" aria-label="Downloads every 10 minutes, the last still running">
        <ResponsiveContainer initialDimension={{ width: 480, height: 270 }}>
          <BarChart data={downloads} barCategoryGap={4}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} />
            <Tooltip content={<ChartTooltipContent />} />
            <Legend content={<ChartLegendContent />} itemSorter={null} />
            <Bar dataKey="success" stackId="downloads" fill="var(--color-success)">
              {downloads.map((bucket, index) => (
                <Cell key={bucket.time} fillOpacity={index === downloads.length - 1 ? 0.4 : 0.82} />
              ))}
            </Bar>
            <Bar dataKey="failure" stackId="downloads" fill="var(--color-failure)" />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
