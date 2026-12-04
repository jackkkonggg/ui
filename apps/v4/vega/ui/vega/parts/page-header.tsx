import { renderElement, type PartProps } from "@ui-sdk/react/primitive";

type PageHeaderSize = "default" | "sm";

/** A page's title row. `size="sm"` makes it a section header; render its title as `<h2>` then. */
export function PageHeader({ size, render, ...props }: PartProps<"div"> & { size?: PageHeaderSize }) {
  return renderElement(
    "div",
    { "data-slot": "page-header", "data-size": size === "sm" ? "sm" : undefined, ...props },
    render,
  );
}

export function PageHeaderTitle({ render, ...props }: PartProps<"h1">) {
  return renderElement("h1", { "data-slot": "page-header-title", ...props }, render);
}

export function PageHeaderDescription({ render, ...props }: PartProps<"span">) {
  return renderElement("span", { "data-slot": "page-header-description", ...props }, render);
}

export function PageHeaderActions({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "page-header-actions", ...props }, render);
}
