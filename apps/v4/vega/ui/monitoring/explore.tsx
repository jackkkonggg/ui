"use client";

import { useState } from "react";
import { Badge } from "../badge";
import { Button } from "../button";
import { Input, InputGroup } from "../input";
import { Table, TableBody, TableCell, TableRow } from "../table";
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallRow,
  WaterfallRowHeader,
} from "../waterfall";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { FilterSelect } from "./controls";
import { Headers, Panel } from "./panel";
import { eventTime, formatCount, formatNumber, type DashboardData, type RequestEvent } from "./telemetry";
import styles from "./monitoring.module.css";

const levels = [
  { value: "all", label: "All levels" },
  { value: "info", label: "Info" },
  { value: "warning", label: "Warning" },
  { value: "error", label: "Error" },
];
const traceId = (event: RequestEvent) => event.id.toString(16).padStart(8, "0");
const levelFor = (status: number) => (status >= 500 ? "error" : status >= 400 ? "warning" : "info");
const levelTones = { error: "critical", warning: "warning", info: "neutral" } as const;

function TraceDetail({ event }: { event: RequestEvent }) {
  const children = (event.spans ?? []).map((span, index) => ({
    value: `span-${index}`,
    label: span.name,
    start: span.startMs,
    duration: span.durationMs,
  }));
  const root = { value: "request", label: event.operation, start: 0, duration: event.durationMs, children };
  const rows = [root, ...children];
  const [selected, setSelected] = useState<string | null>("request");
  const detail = rows.find((span) => span.value === selected);
  return (
    <Panel
      title={`Trace ${traceId(event)}`}
      description={`${event.service} · ${event.operation} · ${formatNumber(event.durationMs)} ms`}
    >
      <Waterfall
        items={[root]}
        defaultExpanded={["request"]}
        aria-label="Trace spans"
        value={selected}
        onValueChange={setSelected}
        format={{ style: "unit", unit: "millisecond", unitDisplay: "narrow" }}
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>Span</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="Timeline">
            <WaterfallAxis maxTicks={4} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {rows.map((span) => (
          <WaterfallRow key={span.value} value={span.value}>
            <WaterfallRowHeader>
              {span === root && (
                <WaterfallIndicator>
                  <CaretRight aria-hidden />
                </WaterfallIndicator>
              )}
              {span.label}
            </WaterfallRowHeader>
            <WaterfallBar />
          </WaterfallRow>
        ))}
      </Waterfall>
      {detail && (
        <p className={styles.spanDetail}>
          {detail.label} · Starts at {formatNumber(detail.start)} ms · Duration {formatNumber(detail.duration)} ms
        </p>
      )}
    </Panel>
  );
}

export function EventExplorer({
  events,
  traces,
  selectedId,
  onTrace,
}: {
  events: RequestEvent[];
  traces?: boolean;
  selectedId: number | null;
  onTrace: (event: RequestEvent) => void;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [page, setPage] = useState(0);
  const search = query.toLowerCase().trim();
  const matches = events.filter(
    (e) =>
      (!traces || e.spans?.length) &&
      (level === "all" || levelFor(e.status) === level) &&
      (!search || [e.service, e.operation, e.status, traceId(e)].join(" ").toLowerCase().includes(search)),
  );
  const pageSize = 10;
  const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
  const currentPage = Math.min(page, lastPage);
  const start = currentPage * pageSize;
  const visible = matches.slice(start, start + pageSize);
  const selected = traces && (matches.find((e) => e.id === selectedId) ?? visible[0]);
  return (
    <div className={styles.stack}>
      {selected && <TraceDetail key={selected.id} event={selected} />}
      <Panel
        title={traces ? "Recorded traces" : "Access logs"}
        description={traces ? "Select a request to inspect its spans." : "Requests in reverse chronological order."}
      >
        <div className={styles.explorerTools}>
          <InputGroup size="sm">
            <MagnifyingGlass aria-hidden />
            <Input
              type="search"
              aria-label={traces ? "Search traces" : "Search logs"}
              placeholder="Search service, operation or status"
              value={query}
              onValueChange={(next) => {
                setQuery(next);
                setPage(0);
              }}
            />
          </InputGroup>
          <FilterSelect
            label="Log level"
            options={levels}
            value={level}
            onChange={(next) => {
              setLevel(next);
              setPage(0);
            }}
          />
        </div>
        {matches.length ? (
          <>
            <Table size="sm" aria-label={traces ? "Recorded traces" : "Access log entries"} tabIndex={0}>
              <Headers labels={["Time (UTC)", "Service / operation", "Status", "Duration", "Trace"]} />
              <TableBody>
                {visible.map((e) => (
                  <TableRow key={e.id} data-selected={selected && selected.id === e.id ? "" : undefined}>
                    <TableCell>{eventTime(e.time)}</TableCell>
                    <TableCell>
                      <strong>{e.service}</strong>
                      <small className={styles.operation}>{e.operation}</small>
                    </TableCell>
                    <TableCell>
                      <Badge tone={levelTones[levelFor(e.status)]}>
                        {e.status} · {levelFor(e.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatNumber(e.durationMs)} ms</TableCell>
                    <TableCell>
                      {e.spans?.length ? (
                        <Button variant="link" aria-label={`Inspect trace ${traceId(e)}`} onClick={() => onTrace(e)}>
                          {traceId(e)}
                        </Button>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className={styles.paging}>
              <span>
                {formatCount(start + 1)}–{formatCount(start + visible.length)} of {formatCount(matches.length)}
              </span>
              <Button size="sm" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
                Previous
              </Button>
              <Button size="sm" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>
                Next
              </Button>
            </div>
          </>
        ) : (
          <p className={styles.empty}>
            {query || level !== "all"
              ? "No requests match these filters."
              : traces
                ? "No traces were recorded in this window."
                : "No requests in this window."}
          </p>
        )}
      </Panel>
    </div>
  );
}

export function AlertList({ data, onInvestigate }: { data: DashboardData; onInvestigate: (service: string) => void }) {
  return (
    <Panel title="Alert rules" description="Evaluated per service over the selected time range.">
      <Table size="sm" aria-label="Alert rule evaluations" tabIndex={0}>
        <Headers labels={["Rule", "Service", "Observed", "State"]} />
        <TableBody>
          {data.alerts.map((rule) => (
            <TableRow key={`${rule.service}/${rule.name}`}>
              <TableCell>
                {rule.name}
                <small className={styles.operation}>
                  ≥ {rule.threshold}
                  {rule.unit}
                </small>
              </TableCell>
              <TableCell>
                <Button variant="link" onClick={() => onInvestigate(rule.service)}>
                  {rule.service}
                </Button>
              </TableCell>
              <TableCell>{rule.value === null ? "—" : `${formatNumber(rule.value)}${rule.unit}`}</TableCell>
              <TableCell>
                <Badge tone={rule.value === null ? "neutral" : rule.firing ? rule.tone : "ready"} dot>
                  {rule.value === null ? "No data" : rule.firing ? "Firing" : "Normal"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
}
