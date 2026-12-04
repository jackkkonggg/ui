import {
  Autocomplete as SdkAutocomplete,
  AutocompleteContent as SdkAutocompleteContent,
  AutocompleteInput as SdkAutocompleteInput,
  type AutocompleteProps,
} from "@ui-sdk/react/autocomplete";
import type { ComponentProps } from "react";
import { ownContent } from "./own-content";
import { lookAttrs, type ControlSize, type ListDensity } from "./variants";

export type AutocompleteInputProps = Omit<ComponentProps<typeof SdkAutocompleteInput>, "size"> & {
  /** Height on the row-control scale: 32, 38 (default) or 44px. A clear and trigger right after the input follow it. */
  size?: ControlSize;
  /** The native `size` attribute: the input's width in characters. */
  htmlSize?: number;
};

export type AutocompleteContentProps = ComponentProps<typeof SdkAutocompleteContent> & {
  /** Row density. "sm" gives rows of at least 36px; default "md". */
  size?: ListDensity;
};

/** ui-sdk's AutocompleteInput with a typed `size`, written as `data-size`; the native size is `htmlSize`. A raw `data-size` wins. */
export function AutocompleteInput({ size, htmlSize, ...props }: AutocompleteInputProps) {
  return <SdkAutocompleteInput {...lookAttrs({ size })} size={htmlSize} {...props} />;
}

/** ui-sdk's AutocompleteContent with a typed row `size`, written as `data-size`. A raw `data-size` wins. */
export function AutocompleteContent({ size, ...props }: AutocompleteContentProps) {
  return <SdkAutocompleteContent {...lookAttrs({ size })} {...props} />;
}

/** ui-sdk's Autocomplete. With `items`, it knows a Vega AutocompleteContent among its children as its own. */
export function Autocomplete(props: AutocompleteProps) {
  return (
    <SdkAutocomplete {...props}>
      <>
        {props.children}
        {ownContent(props.children, AutocompleteContent, SdkAutocompleteContent)}
      </>
    </SdkAutocomplete>
  );
}
