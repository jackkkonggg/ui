/** A step on a component's size scale. Row controls share one scale: 32, 38 and 44px by default. */
export type ControlSize = "sm" | "md" | "lg";

export type ButtonVariant = "secondary" | "solid" | "ghost" | "outline" | "link" | "destructive";

export type ToggleVariant = "secondary" | "ghost" | "outline";

/** The looks a group passes to its children. A group of links isn't a control row, and a
    destructive group would turn every child's focus ring red. */
export type GroupVariant = "secondary" | "solid" | "ghost" | "outline";

/** Row density of an option list's content. */
export type ListDensity = "sm" | "md";

export type ButtonLookProps = {
  /** Default "secondary". */
  variant?: ButtonVariant;
  /** Default "md". */
  size?: ControlSize;
  /**
   * Square, as wide as the size is tall. Give the button an accessible name with aria-label or
   * aria-labelledby. No effect with variant="link".
   */
  iconOnly?: boolean;
};

/** The data attributes for a look: only the keys whose value is defined, so a default left
    unset writes nothing and an explicit one (even "md") always writes its attribute. */
export function lookAttrs(look: { variant?: string; size?: string; iconOnly?: boolean; density?: string }): {
  "data-variant"?: string;
  "data-size"?: string;
  "data-icon-only"?: "";
  "data-density"?: string;
} {
  const attrs: ReturnType<typeof lookAttrs> = {};
  if (look.variant !== undefined) attrs["data-variant"] = look.variant;
  if (look.size !== undefined) attrs["data-size"] = look.size;
  if (look.iconOnly) attrs["data-icon-only"] = "";
  if (look.density !== undefined) attrs["data-density"] = look.density;
  return attrs;
}
