import { renderElement, type PartProps } from "@ui-sdk/react/primitive";

export type SparklineProps = Omit<PartProps<"svg">, "children" | "values"> & {
  label: string;
  values: readonly number[];
};

export function Sparkline({ label, values, render, ...props }: SparklineProps) {
  let min = Infinity;
  let max = -Infinity;
  let latest: number | undefined;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
    latest = value;
  }
  const description = latest === undefined ? "No samples" : `Latest ${latest}, minimum ${min}, maximum ${max}`;
  const points = values.map((value, index) => {
    if (!Number.isFinite(value)) return "";
    const x = values.length === 1 ? 60 : 2 + (index / (values.length - 1)) * 116;
    const y = max === min ? 14 : 26 - ((value - min) / (max - min)) * 24;
    const position = `${x.toFixed(2)},${y.toFixed(2)}`;
    return Number.isFinite(values[index - 1]) ? `L${position}` : `M${position}l0,0`;
  });

  return renderElement("svg", {
    "data-slot": "sparkline",
    role: "img",
    "aria-label": `${label}. ${description}.`,
    viewBox: "0 0 120 28",
    preserveAspectRatio: "none",
    ...props,
    children: <>
      <title>{`${label}. ${description}.`}</title>
      {latest === undefined
        ? <text x="60" y="18" textAnchor="middle">No samples</text>
        : <path d={points.join(" ")} vectorEffect="non-scaling-stroke" />}
    </>,
  }, render);
}
