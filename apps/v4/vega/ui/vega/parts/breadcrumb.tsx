import { mergeProps, renderElement, type PartProps } from "@ui-sdk/react/primitive";

export function Breadcrumb({ render, ...props }: PartProps<"nav">) {
  return renderElement("nav", mergeProps({ "data-slot": "breadcrumb", "aria-label": "Breadcrumb" }, props), render);
}

export function BreadcrumbList({ render, ...props }: PartProps<"ol">) {
  return renderElement("ol", { "data-slot": "breadcrumb-list", ...props }, render);
}

export function BreadcrumbItem({ render, ...props }: PartProps<"li">) {
  return renderElement("li", { "data-slot": "breadcrumb-item", ...props }, render);
}

/** A link to a page above this one. Pass your router's link with `render`. */
export function BreadcrumbLink({ render, ...props }: PartProps<"a">) {
  return renderElement("a", { "data-slot": "breadcrumb-link", ...props }, render);
}

/** The page you're on: plain text, marked as the current page. */
export function BreadcrumbPage({ render, ...props }: PartProps<"span">) {
  return renderElement("span", mergeProps({ "data-slot": "breadcrumb-page", "aria-current": "page" }, props), render);
}

/** Draws a caret between items when it has no children. Screen readers skip it. */
export function BreadcrumbSeparator({ render, ...props }: PartProps<"li">) {
  return renderElement(
    "li",
    mergeProps({ "data-slot": "breadcrumb-separator", role: "presentation", "aria-hidden": "true" }, props),
    render,
  );
}

/** Three dots standing in for collapsed items. Hidden from screen readers; name the menu trigger it sits in. */
export function BreadcrumbEllipsis({ render, ...props }: PartProps<"span">) {
  return renderElement("span", mergeProps({ "data-slot": "breadcrumb-ellipsis", "aria-hidden": "true" }, props), render);
}
