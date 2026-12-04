import { dateInput } from "@ui-sdk/core/date-input";
import { datePicker } from "@ui-sdk/core/date-picker";
import { input, inputGroup } from "@ui-sdk/core/input";
import { numberInput } from "@ui-sdk/core/number-input";
import { passwordInput } from "@ui-sdk/core/password-input";
import { checkServer } from "@ui-sdk/core/testing";
import { timeInput } from "@ui-sdk/core/time-input";
import * as sdkDateInput from "@ui-sdk/react/date-input";
import * as sdkDatePicker from "@ui-sdk/react/date-picker";
import * as sdkInput from "@ui-sdk/react/input";
import * as sdkNumberInput from "@ui-sdk/react/number-input";
import * as sdkPasswordInput from "@ui-sdk/react/password-input";
import * as sdkTimeInput from "@ui-sdk/react/time-input";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { DateInput } from "../vega/ui/vega/parts/date-input";
import { DatePickerInput } from "../vega/ui/vega/parts/date-picker";
import * as dateInputEntry from "../vega/ui/date-input";
import * as datePickerEntry from "../vega/ui/date-picker";
import * as inputEntry from "../vega/ui/input";
import * as numberInputEntry from "../vega/ui/number-input";
import * as passwordInputEntry from "../vega/ui/password-input";
import * as timeInputEntry from "../vega/ui/time-input";
import { Input, InputGroup } from "../vega/ui/vega/parts/input";
import { NumberInput } from "../vega/ui/vega/parts/number-input";
import { PasswordInput } from "../vega/ui/vega/parts/password-input";
import { TimeInput } from "../vega/ui/vega/parts/time-input";
import type { ControlSize } from "../vega/ui/vega/parts/variants";

const sizes: ControlSize[] = ["sm", "md", "lg"];
const { DatePicker } = sdkDatePicker;
const { InputClear } = sdkInput;
const { NumberInputControl, NumberInputGroup, NumberInputIncrement } = sdkNumberInput;
const { PasswordInputControl, PasswordInputToggle } = sdkPasswordInput;

/** Each wrapper rendered with extra props, and how to find the element that carries data-size. */
const fields: { name: string; render: (props: Record<string, unknown>) => ReactElement; find: (container: HTMLElement) => Element | null }[] = [
  { name: "Input", render: (props) => <Input aria-label="Title" {...props} />, find: (c) => c.querySelector('[data-slot="input"]') },
  {
    name: "InputGroup",
    render: (props) => (
      <InputGroup {...props}>
        <Input aria-label="Search" />
      </InputGroup>
    ),
    find: (c) => c.querySelector('[data-slot="input-group"]'),
  },
  {
    name: "PasswordInput",
    render: (props) => (
      <PasswordInput {...props}>
        <PasswordInputControl aria-label="Password" />
      </PasswordInput>
    ),
    find: (c) => c.querySelector('[data-slot="password-input"]'),
  },
  {
    name: "NumberInput",
    render: (props) => (
      <NumberInput defaultValue={2} {...props}>
        <NumberInputGroup>
          <NumberInputControl aria-label="Screens" />
        </NumberInputGroup>
      </NumberInput>
    ),
    find: (c) => c.querySelector('[data-slot="number-input"]'),
  },
  { name: "DateInput", render: (props) => <DateInput aria-label="Premiere" locale="en-GB" {...props} />, find: (c) => c.querySelector('[data-slot="date-input"]') },
  { name: "TimeInput", render: (props) => <TimeInput aria-label="Start" hourCycle={24} {...props} />, find: (c) => c.querySelector('[data-slot="time-input"]') },
  {
    name: "DatePickerInput",
    render: (props) => (
      <DatePicker locale="en-GB">
        <DatePickerInput aria-label="Watch date" {...props} />
      </DatePicker>
    ),
    find: (c) => c.querySelector('[data-slot="date-picker-input"]'),
  },
];

const serverField = (html: string, slot: string) => html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
const slotOf = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

describe.each(fields)("$name", ({ name, render: renderField, find }) => {
  test("writes no data-size without the prop, like ui-sdk's", () => {
    const { container } = render(renderField({}));
    expect(find(container)?.hasAttribute("data-size")).toBe(false);
  });

  test("every size writes its attribute, md included", () => {
    for (const size of sizes) {
      const { container, unmount } = render(renderField({ size }));
      expect(find(container)?.getAttribute("data-size")).toBe(size);
      unmount();
    }
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(renderField({ size: "lg", "data-size": "sm" }));
    expect(find(container)?.getAttribute("data-size")).toBe("sm");
  });

  test("renders on the server", () => {
    const slot = slotOf(name);
    expect(serverField(renderToString(renderField({})), slot)).not.toContain("data-size");
    expect(serverField(renderToString(renderField({ size: "md" })), slot)).toContain('data-size="md"');
    expect(serverField(renderToString(renderField({ size: "lg", "data-size": "sm" })), slot)).toContain('data-size="sm"');
  });
});

describe("htmlSize", () => {
  test("Input forwards it as the native size", () => {
    render(<Input aria-label="Code" size="sm" htmlSize={10} />);
    const el = screen.getByRole("textbox", { name: "Code" });
    expect(el.getAttribute("size")).toBe("10");
    expect(el.getAttribute("data-size")).toBe("sm");
    expect(renderToString(<Input aria-label="Code" />)).not.toMatch(/ size=/);
  });

  test("DatePickerInput forwards it as the native size", () => {
    render(
      <DatePicker locale="en-GB">
        <DatePickerInput aria-label="Watch date" htmlSize={12} />
      </DatePicker>,
    );
    expect(screen.getByRole("textbox", { name: "Watch date" }).getAttribute("size")).toBe("12");
  });
});

describe("ui-sdk's behaviour still works", () => {
  test("Input and InputGroup: typing, then clearing", async () => {
    const onValueChange = vi.fn();
    render(
      <InputGroup size="sm">
        <Input aria-label="Search" size="lg" onValueChange={onValueChange} />
        <InputClear aria-label="Clear" />
      </InputGroup>,
    );
    const field = screen.getByRole("textbox", { name: "Search" });
    await act(async () => fireEvent.input(field, { target: { value: "Dune" } }));
    expect(onValueChange).toHaveBeenLastCalledWith("Dune", expect.anything());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Clear" })));
    expect((field as HTMLInputElement).value).toBe("");
  });

  test("PasswordInput: the toggle shows the password", async () => {
    render(
      <PasswordInput size="lg" defaultValue="hunter2">
        <PasswordInputControl aria-label="Password" />
        <PasswordInputToggle aria-label="Show password" />
      </PasswordInput>,
    );
    const control = screen.getByLabelText("Password") as HTMLInputElement;
    expect(control.type).toBe("password");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Show password" })));
    expect(control.type).toBe("text");
  });

  test("NumberInput: increment steps the value", async () => {
    const onValueChange = vi.fn();
    render(
      <NumberInput size="sm" defaultValue={2} onValueChange={onValueChange}>
        <NumberInputGroup>
          <NumberInputControl aria-label="Screens" />
          <NumberInputIncrement aria-label="More" />
        </NumberInputGroup>
      </NumberInput>,
    );
    await act(async () => {
      fireEvent.pointerDown(screen.getByRole("button", { name: "More" }), { button: 0, pointerType: "mouse" });
      fireEvent.pointerUp(screen.getByRole("button", { name: "More" }), { button: 0, pointerType: "mouse" });
    });
    expect(onValueChange).toHaveBeenCalledWith(3, expect.anything());
  });

  test("DateInput and TimeInput: arrow keys step a segment", async () => {
    const onDate = vi.fn();
    const onTime = vi.fn();
    render(
      <>
        <DateInput aria-label="Premiere" size="sm" locale="en-GB" defaultValue="2026-10-16" onValueChange={onDate} />
        <TimeInput aria-label="Start" size="lg" hourCycle={24} defaultValue="20:30" onValueChange={onTime} />
      </>,
    );
    const day = screen.getAllByRole("spinbutton")[0];
    await act(async () => fireEvent.keyDown(day, { key: "ArrowUp" }));
    expect(onDate).toHaveBeenCalledWith("2026-10-17", expect.anything());
    const hour = screen.getAllByRole("spinbutton").find((el) => el.closest('[data-slot="time-input"]'))!;
    await act(async () => fireEvent.keyDown(hour, { key: "ArrowUp" }));
    expect(onTime).toHaveBeenCalledWith("21:30", expect.anything());
  });

  test("DatePickerInput: a typed date commits on Enter", async () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker locale="en-GB" onValueChange={onValueChange}>
        <DatePickerInput aria-label="Watch date" size="sm" />
      </DatePicker>,
    );
    const field = screen.getByRole("textbox", { name: "Watch date" });
    await act(async () => fireEvent.change(field, { target: { value: "16/10/2026" } }));
    await act(async () => fireEvent.keyDown(field, { key: "Enter" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-10-16", expect.anything());
  });
});

describe("ui-sdk's primitives keep the author's data-size", () => {
  test.each([
    ["input", () => checkServer(input, {}, `<root data-size="sm"></root>`)],
    ["input group", () => checkServer(inputGroup, {}, `<root data-size="lg"></root>`)],
    ["password input", () => checkServer(passwordInput, {}, `<root data-size="sm"><control></control></root>`)],
    ["number input", () => checkServer(numberInput, {}, `<root data-size="lg"><group><control></control></group></root>`)],
    ["date input", () => checkServer(dateInput, { locale: "en-GB" }, `<root data-size="sm"></root>`)],
    ["time input", () => checkServer(timeInput, {}, `<root data-size="lg"></root>`)],
    ["date picker input", () => checkServer(datePicker, { locale: "en-GB", today: "2026-10-14" }, `<root><input data-size="sm"></input></root>`)],
  ])("%s", (_, html) => {
    expect(html()).toMatch(/data-size="(sm|lg)"/);
  });
});

describe("the entries swap in Vega's wrappers and keep the rest of ui-sdk's", () => {
  test.each([
    ["input", inputEntry, sdkInput, { Input, InputGroup }],
    ["password-input", passwordInputEntry, sdkPasswordInput, { PasswordInput }],
    ["number-input", numberInputEntry, sdkNumberInput, { NumberInput }],
    ["date-input", dateInputEntry, sdkDateInput, { DateInput }],
    ["time-input", timeInputEntry, sdkTimeInput, { TimeInput }],
    ["date-picker", datePickerEntry, sdkDatePicker, { DatePickerInput }],
  ] as [string, Record<string, unknown>, Record<string, unknown>, Record<string, unknown>][])("%s", (_, entry, sdk, wrapped) => {
    for (const [key, wrapper] of Object.entries(wrapped)) {
      expect(entry[key]).toBe(wrapper);
      expect(entry[key]).not.toBe(sdk[key]);
    }
    for (const key of Object.keys(sdk)) {
      if (key in wrapped) continue;
      expect(entry[key]).toBe(sdk[key]);
    }
  });
});

describe("types", () => {
  test("size narrows to the scale, and the native size is htmlSize", () => {
    const ok = [
      <Input key="a" size="sm" htmlSize={10} />,
      <InputGroup key="b" size="lg" />,
      <PasswordInput key="c" size="md" />,
      <NumberInput key="d" size="sm" />,
      <DateInput key="e" size="lg" />,
      <TimeInput key="f" size="sm" />,
      <DatePickerInput key="g" size="md" htmlSize={12} />,
    ];
    // @ts-expect-error the native size is htmlSize now
    const numeric = <Input size={10} />;
    // @ts-expect-error the native size is htmlSize now
    const pickerNumeric = <DatePickerInput size={10} />;
    // @ts-expect-error not a step
    const xl = <InputGroup size="xl" />;
    // @ts-expect-error not a step
    const password = <PasswordInput size="xl" />;
    // @ts-expect-error not a step
    const number = <NumberInput size="xl" />;
    // @ts-expect-error not a step
    const date = <DateInput size="xl" />;
    // @ts-expect-error not a step
    const time = <TimeInput size="xl" />;
    expect([...ok, numeric, pickerNumeric, xl, password, number, date, time]).toHaveLength(14);
  });
});
