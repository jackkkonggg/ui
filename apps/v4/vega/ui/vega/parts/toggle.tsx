import { Toggle as SdkToggle, ToggleGroup as SdkToggleGroup } from "@ui-sdk/react/toggle";
import type { ComponentProps } from "react";
import { lookAttrs, type ControlSize, type ToggleVariant } from "./variants";

export type ToggleProps = ComponentProps<typeof SdkToggle> & {
  /** Default "secondary". Inside a menu, menubar or toolbar the container's look applies instead. */
  variant?: ToggleVariant;
  /** Default "md": 32, 38 or 44px tall. Ignored inside a menu, menubar or toolbar. */
  size?: ControlSize;
  /**
   * Square, as wide as the size is tall. Give the toggle an accessible name with aria-label or
   * aria-labelledby. Ignored inside a menu or menubar.
   */
  iconOnly?: boolean;
};

/**
 * ui-sdk's Toggle with Vega's typed look: `variant`, `size` and `iconOnly` write `data-variant`,
 * `data-size` and `data-icon-only`. A raw data attribute passed alongside wins over the prop.
 */
export function Toggle({ variant, size, iconOnly, ...props }: ToggleProps) {
  return <SdkToggle {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

export type ToggleGroupProps<T extends string = string> = ComponentProps<typeof SdkToggleGroup<T>> & {
  /** Passed to every toggle in the group that doesn't set its own. */
  variant?: ToggleVariant;
  /** Passed to every toggle in the group that doesn't set its own. */
  size?: ControlSize;
};

/**
 * ui-sdk's ToggleGroup. `variant` and `size` reach its direct toggles through CSS, so a toggle
 * with its own `variant` or `size` keeps it.
 */
export function ToggleGroup<T extends string = string>({ variant, size, ...props }: ToggleGroupProps<T>) {
  return <SdkToggleGroup<T> {...lookAttrs({ variant, size })} {...props} />;
}
