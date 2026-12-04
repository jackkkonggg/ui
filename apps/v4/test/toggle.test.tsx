import { checkServer } from "@ui-sdk/core/testing";
import { segmentedControl } from "@ui-sdk/core/segmented-control";
import { toggle, toggleGroup } from "@ui-sdk/core/toggle";
import * as sdkSegmented from "@ui-sdk/react/segmented-control";
import * as sdkToggle from "@ui-sdk/react/toggle";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import * as segmentedEntry from "../vega/ui/segmented-control";
import * as toggleEntry from "../vega/ui/toggle";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "../vega/ui/segmented-control";
import { Toggle, ToggleGroup } from "../vega/ui/toggle";
import type { ControlSize, ToggleVariant } from "../vega/ui/vega/parts/variants";

const sizes: ControlSize[] = ["sm", "md", "lg"];
const variants: ToggleVariant[] = ["secondary", "ghost", "outline"];
const lookKeys = ["data-size", "data-variant", "data-icon-only"];

function lookOf(element: Element) {
  return Object.fromEntries(lookKeys.filter((key) => element.hasAttribute(key)).map((key) => [key, element.getAttribute(key)]));
}

function Segmented(props: { size?: ControlSize; "data-size"?: string }) {
  return (
    <SegmentedControl aria-label="Browse" defaultValue="films" {...props}>
      <SegmentedControlIndicator />
      <SegmentedControlItem value="films">Films</SegmentedControlItem>
      <SegmentedControlItem value="series">Series</SegmentedControlItem>
    </SegmentedControl>
  );
}

const segmentedRoot = (container: HTMLElement) => container.querySelector('[data-slot="segmented-control"]')!;

describe("Toggle", () => {
  test("writes nothing by default", () => {
    render(<Toggle>Bold</Toggle>);
    expect(lookOf(screen.getByRole("button"))).toEqual({});
  });

  test("every value writes its attribute, defaults included", () => {
    for (const size of sizes) {
      for (const variant of variants) {
        const { unmount } = render(
          <Toggle size={size} variant={variant} iconOnly aria-label="Bold">
            B
          </Toggle>,
        );
        expect(lookOf(screen.getByRole("button"))).toEqual({ "data-size": size, "data-variant": variant, "data-icon-only": "" });
        unmount();
      }
    }
    render(<Toggle iconOnly={false}>Bold</Toggle>);
    expect(lookOf(screen.getByRole("button"))).toEqual({});
  });

  test("a raw data attribute beats the prop", () => {
    render(
      <Toggle size="lg" data-size="sm" variant="ghost" data-variant="outline">
        Bold
      </Toggle>,
    );
    expect(lookOf(screen.getByRole("button"))).toEqual({ "data-size": "sm", "data-variant": "outline" });
  });

  test("still presses", () => {
    const onPressedChange = vi.fn();
    render(
      <Toggle size="sm" onPressedChange={onPressedChange}>
        Bold
      </Toggle>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  test("renders on the server", () => {
    expect(renderToString(<Toggle>Bold</Toggle>)).not.toMatch(/data-(size|variant|icon-only)/);
    const html = renderToString(
      <Toggle size="md" variant="secondary" iconOnly aria-label="Bold">
        B
      </Toggle>,
    );
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain('data-icon-only=""');
  });

  test("the primitive keeps an author's look attributes without React", () => {
    const html = checkServer(toggle, {}, `<root data-size="sm" data-variant="ghost" data-icon-only="">B</root>`);
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('data-variant="ghost"');
    expect(html).toMatch(/ data-icon-only(="")?[ >]/);
  });
});

describe("ToggleGroup", () => {
  test("writes nothing by default, and every value when set", () => {
    const { container, unmount } = render(<ToggleGroup aria-label="Size" />);
    expect(lookOf(container.firstElementChild!)).toEqual({});
    unmount();
    for (const size of sizes) {
      for (const variant of variants) {
        const view = render(<ToggleGroup aria-label="Size" size={size} variant={variant} />);
        expect(lookOf(view.container.firstElementChild!)).toEqual({ "data-size": size, "data-variant": variant });
        view.unmount();
      }
    }
  });

  test("a raw data attribute beats the prop", () => {
    const { container } = render(<ToggleGroup aria-label="Size" size="sm" data-size="lg" variant="ghost" data-variant="outline" />);
    expect(lookOf(container.firstElementChild!)).toEqual({ "data-size": "lg", "data-variant": "outline" });
  });

  test("still selects, and a toggle keeps its own size", () => {
    const onValueChange = vi.fn();
    render(
      <ToggleGroup aria-label="Size" size="sm" variant="outline" defaultValue={["a"]} onValueChange={onValueChange}>
        <Toggle value="a">A</Toggle>
        <Toggle value="b" size="md">
          B
        </Toggle>
      </ToggleGroup>,
    );
    const [a, b] = screen.getAllByRole("button");
    expect(lookOf(a)).toEqual({});
    expect(lookOf(b)).toEqual({ "data-size": "md" });
    fireEvent.click(b);
    expect(b.getAttribute("aria-pressed")).toBe("true");
    expect(onValueChange).toHaveBeenCalledWith(["b"], expect.anything());
  });

  test("renders on the server", () => {
    expect(renderToString(<ToggleGroup aria-label="Size" />)).not.toMatch(/data-(size|variant)/);
    const html = renderToString(<ToggleGroup aria-label="Size" size="md" variant="secondary" />);
    expect(html).toContain('data-size="md"');
    expect(html).toContain('data-variant="secondary"');
  });

  test("the primitive keeps an author's look attributes without React", () => {
    const html = checkServer(toggleGroup, {}, `<group data-size="sm" data-variant="outline"></group>`);
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('data-variant="outline"');
  });
});

describe("SegmentedControl", () => {
  test("writes nothing by default, and every size when set", () => {
    const { container, unmount } = render(<Segmented />);
    expect(lookOf(segmentedRoot(container))).toEqual({});
    unmount();
    for (const size of sizes) {
      const view = render(<Segmented size={size} />);
      expect(lookOf(segmentedRoot(view.container))).toEqual({ "data-size": size });
      view.unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(<Segmented size="lg" data-size="sm" />);
    expect(lookOf(segmentedRoot(container))).toEqual({ "data-size": "sm" });
  });

  test("still checks an item", () => {
    render(<Segmented size="sm" />);
    const series = screen.getByRole("radio", { name: "Series" });
    fireEvent.click(series);
    expect(series.getAttribute("aria-checked")).toBe("true");
  });

  test("renders on the server", () => {
    expect(renderToString(<Segmented />)).not.toContain("data-size");
    expect(renderToString(<Segmented size="md" />)).toContain('data-size="md"');
  });

  test("the primitive keeps an author's data-size without React", () => {
    const html = checkServer(
      segmentedControl,
      { defaultValue: "a" },
      `<root data-size="lg"><indicator></indicator><item value="a">A</item></root>`,
    );
    expect(html).toContain('data-size="lg"');
  });
});

describe("entries", () => {
  test("toggle: Vega's Toggle and ToggleGroup, everything else from ui-sdk", () => {
    expect(toggleEntry.Toggle).not.toBe(sdkToggle.Toggle);
    expect(toggleEntry.ToggleGroup).not.toBe(sdkToggle.ToggleGroup);
    const wrapped = new Set(["Toggle", "ToggleGroup"]);
    for (const [key, value] of Object.entries(sdkToggle)) {
      if (!wrapped.has(key)) expect(toggleEntry[key as keyof typeof toggleEntry]).toBe(value);
    }
  });

  test("segmented-control: Vega's SegmentedControl, everything else from ui-sdk", () => {
    expect(segmentedEntry.SegmentedControl).not.toBe(sdkSegmented.SegmentedControl);
    for (const [key, value] of Object.entries(sdkSegmented)) {
      if (key !== "SegmentedControl") expect(segmentedEntry[key as keyof typeof segmentedEntry]).toBe(value);
    }
  });
});

describe("types", () => {
  test("props narrow to the scale and generics still infer", () => {
    const elements = [
      <Toggle size="sm" variant="outline" iconOnly aria-label="Bold" key="1" />,
      // @ts-expect-error not a step
      <Toggle size="xl" key="2" />,
      // @ts-expect-error a toggle has no link look
      <Toggle variant="link" key="3" />,
      <ToggleGroup size="lg" variant="ghost" key="4" />,
      // @ts-expect-error a toggle group has no solid look
      <ToggleGroup variant="solid" key="5" />,
      <ToggleGroup
        key="6"
        defaultValue={["a"]}
        onValueChange={(value) => {
          const narrowed: "a"[] = value;
          // @ts-expect-error inferred as "a"[], not a number
          const wrong: number = value;
          return [narrowed, wrong];
        }}
      />,
      <SegmentedControl size="sm" key="7" />,
      // @ts-expect-error not a step
      <SegmentedControl size="xs" key="8" />,
      <SegmentedControl
        key="9"
        defaultValue="a"
        onValueChange={(value) => {
          const narrowed: "a" | null = value;
          // @ts-expect-error inferred as "a" | null, not a number
          const wrong: number = value;
          return [narrowed, wrong];
        }}
      />,
    ];
    expect(elements).toHaveLength(9);
  });
});
