import { renderElement, type PartProps } from "@ui-sdk/react/primitive";
import { Separator } from "@ui-sdk/react/separator";
import type { ComponentProps } from "react";

/** A stack of items. For a real list, render it as `<ul>` and each item as `<li>`. */
export function ItemGroup({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-group", ...props }, render);
}

export function ItemSeparator({ decorative = true, ...props }: ComponentProps<typeof Separator>) {
  return <Separator data-item-separator="" decorative={decorative} {...props} />;
}

type ItemVariant = "default" | "outline" | "muted";

export type ItemDensity = "xs" | "sm" | "md";

export type ItemProps = PartProps<"div"> & {
  variant?: ItemVariant;
  /** Padding, gaps and media size. Default "md". */
  density?: ItemDensity;
  /** @deprecated Use `density` ("default" is `density="md"`). Removed in 0.5.0. */
  size?: "default" | "sm" | "xs";
};

/** A row of media, text and actions. Render it as a link with `render={<a href="…" />}`. */
export function Item({ variant, density, size, render, ...props }: ItemProps) {
  return renderElement(
    "div",
    {
      "data-slot": "item",
      "data-variant": variant === "default" ? undefined : variant,
      "data-size": density !== undefined || size === "default" ? undefined : size,
      "data-density": density,
      ...props,
    },
    render,
  );
}

/** `variant="icon"` sizes one icon; `variant="image"` crops an image to a square. */
export function ItemMedia({ variant, render, ...props }: PartProps<"div"> & { variant?: "default" | "icon" | "image" }) {
  const dataVariant = variant === "default" ? undefined : variant;
  return renderElement("div", { "data-slot": "item-media", "data-variant": dataVariant, ...props }, render);
}

export function ItemContent({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-content", ...props }, render);
}

export function ItemTitle({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-title", ...props }, render);
}

export function ItemDescription({ render, ...props }: PartProps<"p">) {
  return renderElement("p", { "data-slot": "item-description", ...props }, render);
}

export function ItemActions({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-actions", ...props }, render);
}

export function ItemHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-header", ...props }, render);
}

export function ItemFooter({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "item-footer", ...props }, render);
}
