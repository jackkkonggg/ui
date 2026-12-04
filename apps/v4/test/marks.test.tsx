import { checkbox, checkboxGroup } from "@ui-sdk/core/checkbox";
import { radioGroup } from "@ui-sdk/core/radio";
import { switchPrimitive } from "@ui-sdk/core/switch";
import { checkServer } from "@ui-sdk/core/testing";
import * as sdkCheckbox from "@ui-sdk/react/checkbox";
import * as sdkRadio from "@ui-sdk/react/radio";
import * as sdkSwitch from "@ui-sdk/react/switch";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "../vega/ui/vega/parts/checkbox";
import * as checkboxEntry from "../vega/ui/checkbox";
import * as radioEntry from "../vega/ui/radio";
import * as switchEntry from "../vega/ui/switch";
import { Radio, RadioGroup } from "../vega/ui/vega/parts/radio";
import { Switch } from "../vega/ui/vega/parts/switch";

const sizes = ["sm", "md", "lg"] as const;
const lookAttributes = ["data-size", "data-variant", "data-icon-only"];

function expectNoLook(element: Element) {
  for (const name of lookAttributes) expect(element.hasAttribute(name)).toBe(false);
}

function slot(container: HTMLElement, name: string) {
  return container.querySelector(`[data-slot="${name}"]`)!;
}

describe("Checkbox and CheckboxGroup", () => {
  test("no props write no look attributes", () => {
    const { container } = render(
      <CheckboxGroup aria-label="Episodes">
        <Checkbox value="a" />
      </CheckboxGroup>,
    );
    expectNoLook(slot(container, "checkbox-group"));
    expectNoLook(slot(container, "checkbox"));
  });

  test("every size writes data-size on the control, not the hidden input", () => {
    for (const size of sizes) {
      const { container, unmount } = render(
        <CheckboxGroup aria-label="Episodes" size={size}>
          <Checkbox value="a" size={size} />
        </CheckboxGroup>,
      );
      expect(slot(container, "checkbox-group").getAttribute("data-size")).toBe(size);
      expect(slot(container, "checkbox").getAttribute("data-size")).toBe(size);
      expect(container.querySelector("input")?.hasAttribute("data-size") ?? false).toBe(false);
      unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(
      <CheckboxGroup aria-label="Episodes" size="lg" data-size="sm">
        <Checkbox value="a" size="lg" data-size="sm" />
      </CheckboxGroup>,
    );
    expect(slot(container, "checkbox-group").getAttribute("data-size")).toBe("sm");
    expect(slot(container, "checkbox").getAttribute("data-size")).toBe("sm");
  });

  test("still checks, and the group still reports its value", () => {
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup aria-label="Episodes" size="sm" onValueChange={onValueChange}>
        <Checkbox value="a" aria-label="A" />
      </CheckboxGroup>,
    );
    const box = screen.getByRole("checkbox", { name: "A" });
    fireEvent.click(box);
    expect(box.getAttribute("aria-checked")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith(["a"], expect.anything());
  });

  test("renders on the server with the same attributes", () => {
    expect(renderToString(<Checkbox aria-label="A" />)).not.toContain("data-size");
    const html = renderToString(
      <CheckboxGroup aria-label="Episodes" size="md">
        <Checkbox value="a" size="lg" />
      </CheckboxGroup>,
    );
    expect(html).toMatch(/data-slot="checkbox-group"[^>]*data-size="md"|data-size="md"[^>]*data-slot="checkbox-group"/);
    expect(html).toMatch(/data-size="lg"[^>]*data-slot="checkbox"|data-slot="checkbox"[^>]*data-size="lg"/);
  });

  test("the primitives keep the author's data-size without React", () => {
    expect(checkServer(checkbox, {}, `<root data-size="sm"><indicator></indicator></root>`)).toMatch(
      /^<button data-size="sm" data-slot="checkbox"/,
    );
    expect(checkServer(checkboxGroup, {}, `<group data-size="lg"></group>`)).toMatch(
      /^<div data-size="lg" data-slot="checkbox-group"/,
    );
  });

  test("the entry swaps in the wrappers and passes the rest of ui-sdk through", () => {
    expect(checkboxEntry.Checkbox).toBe(Checkbox);
    expect(checkboxEntry.CheckboxGroup).toBe(CheckboxGroup);
    expect(checkboxEntry.Checkbox).not.toBe(sdkCheckbox.Checkbox);
    expect(checkboxEntry.CheckboxGroup).not.toBe(sdkCheckbox.CheckboxGroup);
    for (const key of Object.keys(sdkCheckbox).filter((key) => key !== "Checkbox" && key !== "CheckboxGroup")) {
      expect(checkboxEntry[key as keyof typeof checkboxEntry]).toBe(sdkCheckbox[key as keyof typeof sdkCheckbox]);
    }
  });

  test("types", () => {
    const elements = [
      <Checkbox key="sm" size="sm" />,
      // @ts-expect-error not a step
      <Checkbox key="xl" size="xl" />,
      <CheckboxGroup
        key="group"
        size="lg"
        defaultValue={["a"]}
        onValueChange={(value) => {
          const checked: "a"[] = value;
          return checked;
        }}
      />,
      // @ts-expect-error not a step
      <CheckboxGroup key="group-xl" size="xl" />,
    ];
    expect(elements).toHaveLength(4);
  });
});

describe("Radio and RadioGroup", () => {
  test("no props write no look attributes", () => {
    const { container } = render(
      <RadioGroup aria-label="Quality">
        <Radio value="a" />
      </RadioGroup>,
    );
    expectNoLook(slot(container, "radio-group"));
    expectNoLook(slot(container, "radio"));
  });

  test("every size writes data-size on the control", () => {
    for (const size of sizes) {
      const { container, unmount } = render(
        <RadioGroup aria-label="Quality" size={size}>
          <Radio value="a" size={size} />
        </RadioGroup>,
      );
      expect(slot(container, "radio-group").getAttribute("data-size")).toBe(size);
      expect(slot(container, "radio").getAttribute("data-size")).toBe(size);
      unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(
      <RadioGroup aria-label="Quality" size="lg" data-size="sm">
        <Radio value="a" size="lg" data-size="sm" />
      </RadioGroup>,
    );
    expect(slot(container, "radio-group").getAttribute("data-size")).toBe("sm");
    expect(slot(container, "radio").getAttribute("data-size")).toBe("sm");
  });

  test("still checks, and the group still reports its value", () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label="Quality" size="sm" onValueChange={onValueChange}>
        <Radio value="a" aria-label="A" />
        <Radio value="b" aria-label="B" />
      </RadioGroup>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "B" }));
    expect(screen.getByRole("radio", { name: "B" }).getAttribute("aria-checked")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith("b", expect.anything());
  });

  test("renders on the server with the same attributes", () => {
    const bare = renderToString(
      <RadioGroup aria-label="Quality">
        <Radio value="a" />
      </RadioGroup>,
    );
    expect(bare).not.toContain("data-size");
    const html = renderToString(
      <RadioGroup aria-label="Quality" size="md">
        <Radio value="a" size="sm" />
      </RadioGroup>,
    );
    expect(html).toMatch(/data-slot="radio-group"[^>]*data-size="md"|data-size="md"[^>]*data-slot="radio-group"/);
    expect(html).toMatch(/data-size="sm"[^>]*data-slot="radio"|data-slot="radio"[^>]*data-size="sm"/);
  });

  test("the primitive keeps the author's data-size without React", () => {
    const html = checkServer(
      radioGroup,
      {},
      `<group data-size="lg"><root value="a" data-size="sm"><indicator></indicator></root></group>`,
    );
    expect(html).toMatch(/^<div data-size="lg" data-slot="radio-group"/);
    expect(html).toMatch(/<button data-size="sm" data-slot="radio"/);
  });

  test("the entry swaps in the wrappers and passes the rest of ui-sdk through", () => {
    expect(radioEntry.Radio).toBe(Radio);
    expect(radioEntry.RadioGroup).toBe(RadioGroup);
    expect(radioEntry.Radio).not.toBe(sdkRadio.Radio);
    expect(radioEntry.RadioGroup).not.toBe(sdkRadio.RadioGroup);
    for (const key of Object.keys(sdkRadio).filter((key) => key !== "Radio" && key !== "RadioGroup")) {
      expect(radioEntry[key as keyof typeof radioEntry]).toBe(sdkRadio[key as keyof typeof sdkRadio]);
    }
  });

  test("types", () => {
    const elements = [
      <Radio key="sm" value="a" size="sm" />,
      // @ts-expect-error not a step
      <Radio key="xl" value="a" size="xl" />,
      // @ts-expect-error a radio needs its value
      <Radio key="no-value" size="sm" />,
      <RadioGroup
        key="group"
        size="lg"
        defaultValue="a"
        onValueChange={(value) => {
          const checked: "a" | null = value;
          return checked;
        }}
      />,
      // @ts-expect-error not a step
      <RadioGroup key="group-xl" size="xl" />,
    ];
    expect(elements).toHaveLength(5);
  });
});

describe("Switch", () => {
  test("no props write no look attributes", () => {
    const { container } = render(<Switch aria-label="Autoplay" />);
    expectNoLook(slot(container, "switch"));
  });

  test("every size writes data-size", () => {
    for (const size of sizes) {
      const { container, unmount } = render(<Switch aria-label="Autoplay" size={size} />);
      expect(slot(container, "switch").getAttribute("data-size")).toBe(size);
      unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(<Switch aria-label="Autoplay" size="lg" data-size="sm" />);
    expect(slot(container, "switch").getAttribute("data-size")).toBe("sm");
  });

  test("still turns on", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Autoplay" size="sm" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole("switch", { name: "Autoplay" });
    fireEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("true");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
  });

  test("renders on the server with the same attributes", () => {
    expect(renderToString(<Switch aria-label="Autoplay" />)).not.toContain("data-size");
    expect(renderToString(<Switch aria-label="Autoplay" size="md" />)).toMatch(
      /data-size="md"[^>]*data-slot="switch"|data-slot="switch"[^>]*data-size="md"/,
    );
  });

  test("the primitive keeps the author's data-size without React", () => {
    expect(checkServer(switchPrimitive, {}, `<root data-size="sm"><thumb></thumb></root>`)).toMatch(
      /^<button data-size="sm" data-slot="switch"/,
    );
  });

  test("the entry swaps in the wrapper and passes the rest of ui-sdk through", () => {
    expect(switchEntry.Switch).toBe(Switch);
    expect(switchEntry.Switch).not.toBe(sdkSwitch.Switch);
    for (const key of Object.keys(sdkSwitch).filter((key) => key !== "Switch")) {
      expect(switchEntry[key as keyof typeof switchEntry]).toBe(sdkSwitch[key as keyof typeof sdkSwitch]);
    }
  });

  test("types", () => {
    const elements = [
      <Switch key="sm" size="sm" />,
      // @ts-expect-error not a step
      <Switch key="xl" size="xl" />,
    ];
    expect(elements).toHaveLength(2);
  });
});
