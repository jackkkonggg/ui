"use client";

import { renderElement, type PartProps } from "@ui-sdk/react/primitive";
import { createContext, use, type CSSProperties, type ReactNode } from "react";
import { chartPalettes, type ChartPalette } from "./chart-palettes";

export type ChartConfig = Record<string, { label?: ReactNode; icon?: () => ReactNode; color?: string }>;

const ChartContext = createContext<ChartConfig | null>(null);

export function useChart(): ChartConfig {
  const config = use(ChartContext);
  if (!config) throw new Error("useChart must be used inside a ChartContainer");
  return config;
}

/**
 * Sizes nothing itself: put the chart, or the library's responsive wrapper, inside. Each key
 * in `config` becomes `var(--color-<key>)`; without a color it takes the next color of
 * `palette`: Vega's chart hues (the default), or shades of the foreground with `"mono"`.
 */
export function ChartContainer({
  config,
  palette = "hues",
  style,
  render,
  ...props
}: PartProps<"div"> & { config: ChartConfig; palette?: ChartPalette }) {
  const cycle = chartPalettes[palette];
  const colors = Object.fromEntries(
    Object.entries(config).map(([key, item], index) => {
      const swatch = cycle[index % cycle.length] ?? cycle[0];
      return [`--color-${key}`, item.color ?? swatch.color];
    }),
  ) as CSSProperties;
  const merged = typeof style === "function" ? (state: object) => ({ ...colors, ...style(state) }) : { ...colors, ...style };
  return (
    <ChartContext value={config}>
      {renderElement("div", { "data-slot": "chart", "data-palette": palette === "mono" ? "mono" : undefined, ...props, style: merged }, render)}
    </ChartContext>
  );
}

/** One entry of a tooltip or legend payload, in the shape recharts passes. */
export type ChartPayloadItem = {
  name?: string | number;
  dataKey?: string | number | ((datum: unknown) => unknown);
  value?: unknown;
  color?: string;
  payload?: Record<string, unknown>;
};

function itemKey(item: ChartPayloadItem, nameKey?: string) {
  const fromDatum = nameKey && item.payload?.[nameKey];
  if (typeof fromDatum === "string") return fromDatum;
  if (nameKey) return "value";
  return String((typeof item.dataKey === "function" ? item.name : (item.dataKey ?? item.name)) ?? "value");
}

// Libraries clone these with their own props (recharts adds iconSize, chartWidth and more),
// so only className, style and render reach the element.
type ElementProps = Pick<PartProps<"div">, "className" | "style" | "render">;

type TooltipContentProps = ElementProps & {
  active?: boolean;
  payload?: ChartPayloadItem[];
  label?: ReactNode;
  labelFormatter?: (label: ReactNode, payload: ChartPayloadItem[]) => ReactNode;
  formatter?: (value: unknown, name: string, item: ChartPayloadItem) => ReactNode;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  indicator?: "dot" | "line";
  nameKey?: string;
};

function Indicator({ kind, color }: { kind: "dot" | "line"; color: string }) {
  return (
    <span data-slot="chart-indicator" data-indicator={kind} style={{ "--chart-indicator": color } as CSSProperties} />
  );
}

/** Pass as the library tooltip's `content`; it receives `active`, `payload` and `label`. */
export function ChartTooltipContent({
  active,
  payload,
  label,
  labelFormatter,
  formatter,
  hideLabel,
  hideIndicator,
  indicator = "dot",
  nameKey,
  className,
  style,
  render,
}: TooltipContentProps) {
  const config = useChart();
  if (!active || !payload?.length) return null;
  const children = (
    <>
      {hideLabel || label == null ? null : (
        <div data-slot="chart-tooltip-label">{labelFormatter ? labelFormatter(label, payload) : label}</div>
      )}
      {payload.map((item, index) => {
        const key = itemKey(item, nameKey);
        const name = config[key]?.label ?? item.name ?? key;
        return (
          <div key={`${key}-${index}`} data-slot="chart-tooltip-item">
            {hideIndicator ? null : <Indicator kind={indicator} color={item.color ?? `var(--color-${key})`} />}
            {formatter ? (
              formatter(item.value, String(name), item)
            ) : (
              <>
                <span data-slot="chart-tooltip-name">{name}</span>
                <span data-slot="chart-tooltip-value">
                  {typeof item.value === "number" ? item.value.toLocaleString() : String(item.value ?? "")}
                </span>
              </>
            )}
          </div>
        );
      })}
    </>
  );
  return renderElement("div", { "data-slot": "chart-tooltip", className, style, children }, render);
}

/** Pass as the library legend's `content`; it receives `payload`. */
export function ChartLegendContent({
  payload,
  nameKey,
  hideIcon,
  className,
  style,
  render,
}: ElementProps & { payload?: ChartPayloadItem[]; nameKey?: string; hideIcon?: boolean }) {
  const config = useChart();
  if (!payload?.length) return null;
  const children = payload.map((item, index) => {
    const key = itemKey(item, nameKey);
    const entry = config[key];
    return (
      <div key={`${key}-${index}`} data-slot="chart-legend-item">
        {entry?.icon && !hideIcon ? entry.icon() : <Indicator kind="dot" color={item.color ?? `var(--color-${key})`} />}
        {entry?.label ?? item.name ?? key}
      </div>
    );
  });
  return renderElement("div", { "data-slot": "chart-legend", className, style, children }, render);
}
