import { mergeProps, renderElement, type PartProps } from "@ui-sdk/react/primitive";
import { Separator } from "@ui-sdk/react/separator";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize, type GroupVariant } from "./variants";

type Orientation = "horizontal" | "vertical";

export type ButtonGroupProps = PartProps<"div"> & {
  orientation?: Orientation;
  /** Sizes the buttons, toggles, triggers and fields placed straight inside. A child's own `size` wins. */
  size?: ControlSize;
  /** The look of the buttons and toggles placed straight inside; "solid" reaches only the buttons. A child's own `variant` wins. */
  variant?: GroupVariant;
};

/** Buttons, triggers and inputs joined into one row (or column). Name it with `aria-label`. */
export function ButtonGroup({ orientation = "horizontal", size, variant, render, ...props }: ButtonGroupProps) {
  return renderElement(
    "div",
    mergeProps(
      { "data-slot": "button-group", role: "group", "data-orientation": orientation, ...lookAttrs({ size, variant }) },
      props,
    ),
    render,
  );
}

/** A plain label or icon joined to the buttons beside it. */
export function ButtonGroupText({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "button-group-text", ...props }, render);
}

/** A line between two buttons, across the group: vertical in a row, horizontal in a column. */
export function ButtonGroupSeparator({ orientation = "vertical", decorative = true, ...props }: ComponentProps<typeof Separator>) {
  return <Separator data-button-group-separator="" orientation={orientation} decorative={decorative} {...props} />;
}
