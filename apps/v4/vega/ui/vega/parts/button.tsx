import { Button as SdkButton, type ButtonActionDetails, type ButtonOptions, type ButtonState } from "@ui-sdk/react/button";
import type { PartProps } from "@ui-sdk/react/primitive";
import type { ComponentProps, MouseEvent } from "react";
import { lookAttrs, type ButtonLookProps } from "./variants";

type SdkButtonProps = ComponentProps<typeof SdkButton>;
type AnchorButtonProps = Omit<PartProps<"a", ButtonState>, "render" | "onClick"> &
  Omit<ButtonOptions, "type"> & {
    href: string;
    render?: never;
    onClick?: (event: MouseEvent<HTMLAnchorElement>, details: ButtonActionDetails) => unknown;
  };

export type ButtonProps<Element extends "button" | "a" = "button"> = ButtonLookProps &
  (Element extends "a" ? AnchorButtonProps : SdkButtonProps & { href?: never });

/**
 * ui-sdk's Button with Vega's looks.
 *
 * - `href`: render a native link. Use either `href` or `render`.
 * - `variant`: `"secondary"` (default), `"solid"`, `"ghost"`, `"outline"`, `"link"` or
 *   `"destructive"`.
 * - `size`: `"sm"`, `"md"` (default) or `"lg"`, 32, 38 and 44px tall by default.
 * - `iconOnly`: a square as wide as the size is tall. Name the button with `aria-label` or
 *   `aria-labelledby`. No effect with `variant="link"`.
 *
 * Inside a menu, menubar or toolbar the container's own look applies, and these props do
 * nothing. A raw `data-variant` or `data-size` wins over the prop.
 */
export function Button(props: ButtonProps<"button" | "a">): ReturnType<typeof SdkButton>;
// React's ComponentProps reads the last overload. Existing wrappers expect native button props.
export function Button(props: ButtonProps): ReturnType<typeof SdkButton>;
export function Button({ variant, size, iconOnly, ...props }: ButtonProps<"button" | "a">) {
  const look = lookAttrs({ variant, size, iconOnly });
  if (props.href === undefined) return <SdkButton {...look} {...props} />;
  const { href, render, type, ...linkProps } = props;
  if (render !== undefined) throw new TypeError("Button accepts either href or render. Choose one.");

  // ui-sdk types refs and event targets as its default element even when render supplies an anchor.
  const anchorButton = { ...look, ...linkProps, render: <a href={href} type={type} /> };
  return <SdkButton {...(anchorButton as SdkButtonProps)} />;
}
