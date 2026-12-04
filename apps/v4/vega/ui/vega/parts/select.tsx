import {
  Select as SdkSelect,
  SelectContent as SdkSelectContent,
  SelectTrigger as SdkSelectTrigger,
  type SelectProps,
} from "@ui-sdk/react/select";
import type { ComponentProps } from "react";
import { ownContent } from "./own-content";
import { lookAttrs, type ControlSize, type ListDensity } from "./variants";

export type SelectTriggerProps = ComponentProps<typeof SdkSelectTrigger> & {
  /** Height on the row-control scale: 32, 38 (default) or 44px. Inside a toolbar the toolbar's size wins. */
  size?: ControlSize;
};

export type SelectContentProps = ComponentProps<typeof SdkSelectContent> & {
  /** Row density. "sm" gives rows of at least 36px; default "md". */
  size?: ListDensity;
};

/** ui-sdk's SelectTrigger with a typed `size`, written as `data-size`. A raw `data-size` wins. */
export function SelectTrigger({ size, ...props }: SelectTriggerProps) {
  return <SdkSelectTrigger {...lookAttrs({ size })} {...props} />;
}

/** ui-sdk's SelectContent with a typed row `size`, written as `data-size`. A raw `data-size` wins. */
export function SelectContent({ size, ...props }: SelectContentProps) {
  return <SdkSelectContent {...lookAttrs({ size })} {...props} />;
}

/** ui-sdk's Select. With `items`, it knows a Vega SelectContent among its children as its own. */
export function Select<T = string, Multiple extends boolean | undefined = false>(props: SelectProps<T, Multiple>) {
  return (
    <SdkSelect<T, Multiple> {...props}>
      <>
        {props.children}
        {ownContent(props.children, SelectContent, SdkSelectContent)}
      </>
    </SdkSelect>
  );
}
