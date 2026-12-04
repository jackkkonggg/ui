import {
  Menu as SdkMenu,
  MenuContent as SdkMenuContent,
  MenuTrigger as SdkMenuTrigger,
  type MenuProps,
} from "@ui-sdk/react/menu";
import type { ComponentProps } from "react";
import { ownContent } from "./own-content";
import { lookAttrs, type ButtonLookProps, type ButtonVariant, type ListDensity } from "./variants";

export type MenuTriggerProps = ComponentProps<typeof SdkMenuTrigger> &
  Omit<ButtonLookProps, "variant"> & { variant?: Exclude<ButtonVariant, "link"> };

export type MenuContentProps<Payload = unknown> = ComponentProps<typeof SdkMenuContent<Payload>> & {
  /** Row density. "sm" gives rows of at least 36px; default "md". */
  size?: ListDensity;
};

/** ui-sdk's Menu. With `items`, it knows a Vega MenuContent among its children as its own. */
export function Menu(props: MenuProps) {
  return (
    <SdkMenu {...props}>
      <>
        {props.children}
        {ownContent(props.children, MenuContent, SdkMenuContent)}
      </>
    </SdkMenu>
  );
}

/**
 * The button that opens the menu, with Vega's button look. `variant` (default "secondary", no
 * "link"), `size` (default "md") and `iconOnly` write `data-variant`, `data-size` and
 * `data-icon-only`; left unset they write nothing. A raw `data-*` you pass wins. Inside a menu's
 * content, a menubar or a toolbar the trigger keeps its container's compact look, so leave them
 * unset there: size and iconOnly do nothing, and ui-sdk's web.css still fills a "solid" one.
 */
export function MenuTrigger({
  variant,
  size,
  iconOnly,
  ...props
}: MenuTriggerProps) {
  return <SdkMenuTrigger {...lookAttrs({ variant, size, iconOnly })} {...props} />;
}

/**
 * The popup that holds the items. `size="sm"` gives compact rows of at least 36px; the default
 * "md" keeps ui-sdk's rows. It writes `data-size` when set. A submenu's content takes a raw
 * `data-size`.
 */
export function MenuContent<Payload = unknown>({
  size,
  ...props
}: MenuContentProps<Payload>) {
  return <SdkMenuContent<Payload> {...lookAttrs({ size })} {...props} />;
}
