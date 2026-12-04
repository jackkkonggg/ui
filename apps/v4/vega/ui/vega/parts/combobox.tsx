import {
  Combobox as SdkCombobox,
  ComboboxChips as SdkComboboxChips,
  ComboboxContent as SdkComboboxContent,
  ComboboxInput as SdkComboboxInput,
  type ComboboxProps,
} from "@ui-sdk/react/combobox";
import type { ComponentProps } from "react";
import { ownContent } from "./own-content";
import { lookAttrs, type ControlSize, type ListDensity } from "./variants";

export type ComboboxInputProps = Omit<ComponentProps<typeof SdkComboboxInput>, "size"> & {
  /** Height on the row-control scale: 32, 38 (default) or 44px. A clear and trigger right after the input follow it. */
  size?: ControlSize;
  /** The native `size` attribute: the input's width in characters. */
  htmlSize?: number;
};

export type ComboboxChipsProps = ComponentProps<typeof SdkComboboxChips> & {
  /** Minimum height on the row-control scale: 32, 38 (default) or 44px. A trigger right after the chips follows it. */
  size?: ControlSize;
};

export type ComboboxContentProps = ComponentProps<typeof SdkComboboxContent> & {
  /** Row density. "sm" gives rows of at least 36px; default "md". */
  size?: ListDensity;
};

/** ui-sdk's ComboboxInput with a typed `size`, written as `data-size`; the native size is `htmlSize`. A raw `data-size` wins. */
export function ComboboxInput({ size, htmlSize, ...props }: ComboboxInputProps) {
  return <SdkComboboxInput {...lookAttrs({ size })} size={htmlSize} {...props} />;
}

/** ui-sdk's ComboboxChips with a typed `size`, written as `data-size`. A raw `data-size` wins. */
export function ComboboxChips({ size, ...props }: ComboboxChipsProps) {
  return <SdkComboboxChips {...lookAttrs({ size })} {...props} />;
}

/** ui-sdk's ComboboxContent with a typed row `size`, written as `data-size`. A raw `data-size` wins. */
export function ComboboxContent({ size, ...props }: ComboboxContentProps) {
  return <SdkComboboxContent {...lookAttrs({ size })} {...props} />;
}

/** ui-sdk's Combobox. With `items`, it knows a Vega ComboboxContent among its children as its own. */
export function Combobox<T = string, Multiple extends boolean | undefined = false>(props: ComboboxProps<T, Multiple>) {
  return (
    <SdkCombobox<T, Multiple> {...props}>
      <>
        {props.children}
        {ownContent(props.children, ComboboxContent, SdkComboboxContent)}
      </>
    </SdkCombobox>
  );
}
