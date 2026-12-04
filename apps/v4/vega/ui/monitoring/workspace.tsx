"use client";

import { useMemo, useRef, useState } from "react";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "../tabs";
import { ChartLineUp } from "@phosphor-icons/react/dist/ssr/ChartLineUp";
import { Clock } from "@phosphor-icons/react/dist/ssr/Clock";
import { Stack } from "@phosphor-icons/react/dist/ssr/Stack";
import { FilterSelect, SourcePicker } from "./controls";
import { AlertList, EventExplorer } from "./explore";
import { Overview, Summary } from "./overview";
import { sampleSnapshot } from "./sample";
import { clockTime, windowData, type RequestEvent, type TimeRange } from "./telemetry";
import styles from "./monitoring.module.css";

const ranges = [
  { value: "15", label: "Last 15 minutes" },
  { value: "60", label: "Last hour" },
  { value: "360", label: "Last 6 hours" },
];
const tabs = ["Overview", "Logs", "Traces", "Alerts"];
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function MonitoringWorkspace() {
  const [snapshot, setSnapshot] = useState(sampleSnapshot);
  const [range, setRange] = useState<TimeRange>(60);
  const [service, setService] = useState<string | null>(null);
  const [tab, setTab] = useState("Overview");
  const tabButtons = useRef<Record<string, HTMLButtonElement | null>>({});
  const [trace, setTrace] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const data = useMemo(() => windowData(snapshot, service, range), [snapshot, service, range]);
  const filters = [
    { value: "", label: "All services" },
    ...data.services.map((name) => ({ value: name, label: name })),
  ];

  function changeSource(next: typeof snapshot) {
    setSnapshot(next);
    setService(null);
    setTrace(null);
    setRevision((n) => n + 1);
  }
  function showTab(name: string) {
    setTab(name);
    tabButtons.current[name]?.focus();
  }

  function openService(name: string) {
    setService(name);
    setTrace(null);
    showTab("Logs");
  }
  function openTrace(event: RequestEvent) {
    setTrace(event.id);
    showTab("Traces");
  }

  return (
    <section className={styles.workspace} aria-label="Monitoring workspace">
      <div className={styles.toolbar}>
        <div className={styles.workspaceName}>
          <span className={styles.signalMark}>
            <ChartLineUp aria-hidden />
          </span>
          <h2>Service overview</h2>
        </div>
        <div className={styles.filters}>
          <FilterSelect
            label="Service filter"
            options={filters}
            value={service ?? ""}
            onChange={(value) => {
              setService(value || null);
              setTrace(null);
            }}
            icon={<Stack aria-hidden />}
          />
          <FilterSelect
            label="Time range"
            options={ranges}
            value={String(range)}
            onChange={(value) => {
              setRange(value === "15" ? 15 : value === "360" ? 360 : 60);
              setTrace(null);
            }}
            icon={<Clock aria-hidden />}
          />
          <SourcePicker name={snapshot.name} onImport={changeSource} onReset={() => changeSource(sampleSnapshot())} />
        </div>
      </div>
      <div className={styles.metadata}>
        <span>{snapshot.name}</span>
        <span>
          {date.format(data.start)}
          {date.format(data.start) !== date.format(data.end) && ` – ${date.format(data.end)}`}
        </span>
        <span>
          {clockTime(data.start)}–{clockTime(data.end)} UTC
        </span>
      </div>
      <Summary data={data} onAlerts={() => showTab("Alerts")} />
      <Tabs
        value={tab}
        onValueChange={(next) => {
          if (next) setTab(next);
        }}
        className={styles.tabs}
      >
        <TabsList aria-label="Telemetry views">
          {tabs.map((name) => (
            <TabsTab
              key={name}
              value={name}
              ref={(element) => {
                tabButtons.current[name] = element;
              }}
            >
              {name}
            </TabsTab>
          ))}
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="Overview">
          <Overview data={data} onService={openService} />
        </TabsPanel>
        <TabsPanel value="Logs">
          <EventExplorer
            key={JSON.stringify([revision, service, range])}
            events={data.events}
            selectedId={null}
            onTrace={openTrace}
          />
        </TabsPanel>
        <TabsPanel value="Traces">
          <EventExplorer
            key={JSON.stringify([revision, service, range])}
            events={data.events}
            traces
            selectedId={trace}
            onTrace={openTrace}
          />
        </TabsPanel>
        <TabsPanel value="Alerts">
          <AlertList data={data} onInvestigate={openService} />
        </TabsPanel>
      </Tabs>
    </section>
  );
}
