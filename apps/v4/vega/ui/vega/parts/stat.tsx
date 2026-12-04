import { renderElement, type PartProps } from "@ui-sdk/react/primitive";

/** A ruled strip of stats. Two columns on a narrow container, one row on a wide one. */
export function StatGroup({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "stat-group", ...props }, render);
}

/** One figure. Render it as a link with `render={<a href="…" />}` to make it clickable. */
export function Stat({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "stat", ...props }, render);
}

export function StatLabel({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "stat-label", ...props }, render);
}

type StatTone = "warning" | "critical";

export function StatValue({ tone, render, ...props }: PartProps<"div"> & { tone?: StatTone }) {
  return renderElement("div", { "data-slot": "stat-value", "data-tone": tone, ...props }, render);
}

export function StatUnit({ render, ...props }: PartProps<"span">) {
  return renderElement("span", { "data-slot": "stat-unit", ...props }, render);
}

export function StatDescription({ render, ...props }: PartProps<"p">) {
  return renderElement("p", { "data-slot": "stat-description", ...props }, render);
}
