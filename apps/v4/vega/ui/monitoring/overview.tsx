"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
  chartPalettes,
} from "../chart";
import { Badge } from "../badge";
import { Button } from "../button";
import { Stat, StatDescription, StatGroup, StatLabel, StatUnit, StatValue } from "../stat";
import { Table, TableBody, TableCell, TableRow } from "../table";
import { Heatmap } from "../heatmap";
import { Sparkline } from "../sparkline";
import { StateTimeline } from "../state-timeline";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { Panel, Headers } from "./panel";
import { requestThroughput } from "./throughput";
import { clockTime, formatCount, formatNumber, minute, type DashboardData } from "./telemetry";
import styles from "./monitoring.module.css";

const axisTick = { fill: "var(--vega-color-muted-foreground)" };

function Traffic({ data }: { data: DashboardData }) {
  const id = useId();
  const { series, points } = requestThroughput(data);
  const config = Object.fromEntries(series.map((group) => [group.dataKey, group]));
  return (
    <Panel title="Request throughput" description={`Requests per minute · ${data.step / minute}-minute buckets`}>
      <ChartContainer className={styles.chart} config={config}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height: 170 }}>
          <AreaChart
            data={points}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            aria-label="Request throughput by service"
          >
            <defs>
              {series.map((group) => (
                <linearGradient key={group.dataKey} id={`${id}-${group.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={group.color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={group.color} stopOpacity={0.01} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 4" />
            <XAxis
              dataKey="time"
              tick={axisTick}
              interval="preserveStartEnd"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              minTickGap={30}
            />
            <YAxis tick={axisTick} width={34} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<ChartTooltipContent />} />
            {series.map((group) => (
              <Area
                key={group.dataKey}
                dataKey={group.dataKey}
                type="linear"
                stroke={group.color}
                strokeWidth={2}
                fill={`url(#${id}-${group.dataKey})`}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
        <ChartLegendContent payload={series.map(({ dataKey }) => ({ dataKey }))} />
      </ChartContainer>
      <details className={styles.dataDetails}>
        <summary>View throughput data</summary>
        <Table size="sm" aria-label="Requests per minute by service" tabIndex={0}>
          <Headers labels={["UTC", ...series.map((group) => group.label)]} />
          <TableBody>
            {points.map((point) => (
              <TableRow key={point.time}>
                <TableCell>{point.time}</TableCell>
                {series.map(({ dataKey }) => (
                  <TableCell key={dataKey}>{point[dataKey]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </details>
    </Panel>
  );
}

export function Summary({ data, onAlerts }: { data: DashboardData; onAlerts: () => void }) {
  const { summary, buckets, alerts } = data;
  const stats = [
    {
      label: "Request rate",
      value: formatNumber(summary.count / data.minutes),
      unit: "req/min",
      hint: `${formatCount(summary.count)} requests`,
      values: buckets.map((b) => (b.count * minute) / data.step),
    },
    {
      label: "P95 latency",
      value: summary.p95 === null ? "—" : formatNumber(summary.p95),
      unit: "ms",
      hint: "95th percentile",
      values: buckets.map((b) => b.p95),
    },
    {
      label: "Error rate",
      value: summary.errorRate === null ? "—" : summary.errorRate.toFixed(2),
      unit: "%",
      hint: `${formatCount(summary.failures)} server errors`,
      values: buckets.map((b) => b.errorRate),
    },
  ];
  const firing = alerts.filter((rule) => rule.firing).length;
  return (
    <StatGroup className={styles.stats}>
      {stats.map((stat, i) => (
        <Stat key={stat.label}>
          <StatLabel>{stat.label}</StatLabel>
          <StatValue>
            {stat.value}
            <StatUnit>{stat.unit}</StatUnit>
          </StatValue>
          <StatDescription>{stat.hint}</StatDescription>
          {stat.values.every((n): n is number => n !== null) && (
            <Sparkline
              className={styles.spark}
              style={{ color: chartPalettes.hues[i].color }}
              label={`${stat.label} over the selected window`}
              values={stat.values}
            />
          )}
        </Stat>
      ))}
      <Stat render={<button type="button" onClick={onAlerts} />}>
        <StatLabel>
          Firing alerts <ArrowUpRight aria-hidden />
        </StatLabel>
        <StatValue tone={firing ? "warning" : undefined}>{firing}</StatValue>
        <StatDescription>{alerts.length} rules evaluated</StatDescription>
      </Stat>
    </StatGroup>
  );
}

export function Overview({ data, onService }: { data: DashboardData; onService: (service: string) => void }) {
  return (
    <div className={styles.panelGrid}>
      <Traffic data={data} />
      <Panel title="Latency distribution" description={`Request counts · ${data.heatStep / minute}-minute buckets`}>
        <Heatmap label="Request latency distribution" rows={data.heatRows} columns={data.columns} />
      </Panel>
      <Panel title="Service health" description="Thresholds evaluated over the selected window">
        <Table size="sm" aria-label="Service health" tabIndex={0}>
          <Headers labels={["Service", "State", "P95", "5xx"]} />
          <TableBody>
            {data.servicesInWindow.map((s) => (
              <TableRow key={s.name}>
                <TableCell>
                  <Button variant="link" onClick={() => onService(s.name)}>
                    {s.name}
                  </Button>
                </TableCell>
                <TableCell>
                  <Badge tone={s.tone} dot>
                    {s.label}
                  </Badge>
                </TableCell>
                <TableCell>{s.p95 === null ? "—" : `${formatNumber(s.p95)} ms`}</TableCell>
                <TableCell>{s.errorRate === null ? "—" : `${s.errorRate.toFixed(2)}%`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
      <Panel title="State history" description={`Service health in ${data.step / minute}-minute intervals`}>
        <StateTimeline
          label="Service state history"
          start={data.start}
          end={data.end}
          rows={data.states}
          formatTime={clockTime}
        />
      </Panel>
    </div>
  );
}
