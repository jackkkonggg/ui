import { mergeProps, renderElement, type PartProps } from "@ui-sdk/react/primitive";

// Vega parts with no behaviour, so no primitive: each renders one element with its data-slot,
// takes `render` like every ui-sdk part, and works in a Server Component.
// components/<name>.css draws it, so the same markup works without React too.

export type CardDensity = "sm" | "md";

export type CardProps = PartProps<"div"> & {
  /** Padding: "sm" is 1rem, the default "md" 1.5rem. */
  density?: CardDensity;
  /** @deprecated Use `density`. Removed in 0.5.0. */
  size?: CardDensity;
};

export function Card({ density, size, render, ...props }: CardProps) {
  return renderElement(
    "div",
    {
      "data-slot": "card",
      "data-size": density === undefined && size === "sm" ? "sm" : undefined,
      "data-density": density,
      ...props,
    },
    render,
  );
}

export function CardHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "card-header", ...props }, render);
}

export function CardTitle({ render, ...props }: PartProps<"h3">) {
  return renderElement("h3", { "data-slot": "card-title", ...props }, render);
}

export function CardDescription({ render, ...props }: PartProps<"p">) {
  return renderElement("p", { "data-slot": "card-description", ...props }, render);
}

export function CardAction({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "card-action", ...props }, render);
}

export function CardContent({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "card-content", ...props }, render);
}

export function CardFooter({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "card-footer", ...props }, render);
}

/** The table sits in a container that scrolls sideways when the columns don't fit. */
export function Table({ size, render, ...props }: PartProps<"table"> & { size?: "default" | "sm" }) {
  return (
    <div data-slot="table-container" data-size={size === "sm" ? "sm" : undefined}>
      {renderElement("table", { "data-slot": "table", ...props }, render)}
    </div>
  );
}

export function TableHeader({ render, ...props }: PartProps<"thead">) {
  return renderElement("thead", { "data-slot": "table-header", ...props }, render);
}

export function TableBody({ render, ...props }: PartProps<"tbody">) {
  return renderElement("tbody", { "data-slot": "table-body", ...props }, render);
}

export function TableFooter({ render, ...props }: PartProps<"tfoot">) {
  return renderElement("tfoot", { "data-slot": "table-footer", ...props }, render);
}

export function TableRow({ render, ...props }: PartProps<"tr">) {
  return renderElement("tr", { "data-slot": "table-row", ...props }, render);
}

export function TableHead({ render, ...props }: PartProps<"th">) {
  return renderElement("th", { "data-slot": "table-head", ...props }, render);
}

export function TableCell({ render, ...props }: PartProps<"td">) {
  return renderElement("td", { "data-slot": "table-cell", ...props }, render);
}

export function TableCaption({ render, ...props }: PartProps<"caption">) {
  return renderElement("caption", { "data-slot": "table-caption", ...props }, render);
}

type BadgeVariant = "secondary" | "solid" | "outline" | "destructive";
type BadgeTone = "ready" | "warning" | "critical" | "neutral";

type BadgeProps = PartProps<"span"> & {
  variant?: BadgeVariant;
  /** A status colour. It wins over `variant`. */
  tone?: BadgeTone;
  /** A square status dot before the label. */
  dot?: boolean;
  /** Pulses the dot, and shows it without `dot`. */
  live?: boolean;
  size?: "default" | "lg";
};

export function Badge({ variant, tone, dot, live, size, render, ...props }: BadgeProps) {
  return renderElement(
    "span",
    {
      "data-slot": "badge",
      "data-variant": variant === "secondary" ? undefined : variant,
      "data-tone": tone,
      "data-dot": dot ? "" : undefined,
      "data-live": live ? "" : undefined,
      "data-size": size === "lg" ? "lg" : undefined,
      ...props,
    },
    render,
  );
}

/** Announced as soon as it appears. Pass `role="status"` for a message that isn't urgent. */
export function Alert({ variant, render, ...props }: PartProps<"div"> & { variant?: "default" | "destructive" }) {
  const dataVariant = variant === "destructive" ? "destructive" : undefined;
  return renderElement("div", mergeProps({ "data-slot": "alert", role: "alert", "data-variant": dataVariant }, props), render);
}

export function AlertTitle({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "alert-title", ...props }, render);
}

export function AlertDescription({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "alert-description", ...props }, render);
}

export function Empty({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "empty", ...props }, render);
}

export function EmptyHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "empty-header", ...props }, render);
}

/** `variant="icon"` frames a single icon in a tile; the default leaves the media as it is. */
export function EmptyMedia({ variant, render, ...props }: PartProps<"div"> & { variant?: "default" | "icon" }) {
  const dataVariant = variant === "icon" ? "icon" : undefined;
  return renderElement("div", { "data-slot": "empty-media", "data-variant": dataVariant, ...props }, render);
}

export function EmptyTitle({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "empty-title", ...props }, render);
}

export function EmptyDescription({ render, ...props }: PartProps<"p">) {
  return renderElement("p", { "data-slot": "empty-description", ...props }, render);
}

export function EmptyContent({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "empty-content", ...props }, render);
}

/** `variant="quiet"` drops the key cap and sets the key in small mono, for shortcut digits in a nav or list. */
export function Kbd({ variant, render, ...props }: PartProps<"kbd"> & { variant?: "default" | "quiet" }) {
  const dataVariant = variant === "quiet" ? "quiet" : undefined;
  return renderElement("kbd", { "data-slot": "kbd", "data-variant": dataVariant, ...props }, render);
}

export function KbdGroup({ render, ...props }: PartProps<"kbd">) {
  return renderElement("kbd", { "data-slot": "kbd-group", ...props }, render);
}

/** A still placeholder; size it, and mark the region that is loading with `aria-busy`. */
export function Skeleton({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "skeleton", "aria-hidden": "true", ...props }, render);
}

/**
 * Phosphor's CircleNotch, turning. It announces itself as "Loading" unless given a label, or
 * stays silent with `aria-hidden` when the control around it already says it is busy.
 */
export function Spinner({ render, ...props }: PartProps<"svg">) {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  const own = {
    "data-slot": "spinner",
    role: hidden ? undefined : "status",
    "aria-label": hidden ? undefined : "Loading",
    width: "1em",
    height: "1em",
    viewBox: "0 0 256 256",
    fill: "currentColor",
    children: (
      <path d="M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a8,8,0,0,1,6.68,14.54C60.15,61.59,40,93.27,40,128a88,88,0,0,0,176,0c0-34.73-20.15-66.41-51.34-80.73a8,8,0,0,1,6.68-14.54C208.19,49.64,232,87,232,128Z" />
    ),
  };
  return renderElement("svg", mergeProps(own, props), render);
}
