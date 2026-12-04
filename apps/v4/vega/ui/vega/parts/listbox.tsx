import { Listbox as SdkListbox, type ListboxProps as SdkListboxProps } from "@ui-sdk/react/listbox";
import { lookAttrs, type ListDensity } from "./variants";

export type ListboxProps<T = string, Multiple extends boolean | undefined = false> = SdkListboxProps<T, Multiple> & {
  /** Row density. "sm" gives rows of at least 36px; default "md". */
  size?: ListDensity;
};

/** ui-sdk's Listbox with a typed row `size`, written as `data-size`. A raw `data-size` wins. */
export function Listbox<T = string, Multiple extends boolean | undefined = false>({ size, ...props }: ListboxProps<T, Multiple>) {
  // Without size, the rest is the SDK's props; TS can't narrow a generic Omit back to them.
  const listboxProps = props as SdkListboxProps<T, Multiple>;
  return <SdkListbox<T, Multiple> {...lookAttrs({ size })} {...listboxProps} />;
}
