import { describe, expect, test } from "vitest";
import * as entry from "../vega/ui/variants";
import { lookAttrs, type ButtonLookProps, type ControlSize, type GroupVariant } from "../vega/ui/vega/parts/variants";

describe("lookAttrs", () => {
  test("writes nothing for an unset look", () => {
    expect(lookAttrs({})).toEqual({});
    expect(lookAttrs({ variant: undefined, size: undefined, iconOnly: undefined, density: undefined })).toEqual({});
  });

  test("writes a defined default, so a child can override a group", () => {
    expect(lookAttrs({ size: "md" })).toEqual({ "data-size": "md" });
    expect(lookAttrs({ variant: "secondary" })).toEqual({ "data-variant": "secondary" });
    expect(lookAttrs({ density: "md" })).toEqual({ "data-density": "md" });
  });

  test("iconOnly is an empty attribute when on and absent when off", () => {
    expect(lookAttrs({ iconOnly: true })).toEqual({ "data-icon-only": "" });
    expect(lookAttrs({ iconOnly: false })).toEqual({});
  });

  test("writes every defined key together", () => {
    expect(lookAttrs({ variant: "outline", size: "lg", iconOnly: true })).toEqual({
      "data-variant": "outline",
      "data-size": "lg",
      "data-icon-only": "",
    });
  });

  test("the entry re-exports the module", () => {
    expect(entry.lookAttrs).toBe(lookAttrs);
  });

  test("types narrow to the scale", () => {
    const size: ControlSize = "sm";
    // @ts-expect-error not a step
    const xl: ControlSize = "xl";
    // @ts-expect-error a group of links isn't a control row
    const link: GroupVariant = "link";
    // @ts-expect-error a destructive group would recolour every child's ring
    const destructive: GroupVariant = "destructive";
    const look: ButtonLookProps = { variant: "link", size, iconOnly: true };
    expect([xl, link, destructive, look.variant]).toHaveLength(4);
  });
});
