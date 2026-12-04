import { avatar } from "@ui-sdk/core/avatar";
import { otpInput } from "@ui-sdk/core/otp-input";
import { checkServer } from "@ui-sdk/core/testing";
import * as sdkAvatar from "@ui-sdk/react/avatar";
import * as sdkOtp from "@ui-sdk/react/otp-input";
import { fireEvent, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { Avatar as AvatarWrapper } from "../vega/ui/vega/parts/avatar";
import * as avatarEntry from "../vega/ui/avatar";
import { Avatar, AvatarFallback, AvatarImage } from "../vega/ui/avatar";
import * as otpEntry from "../vega/ui/otp-input";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "../vega/ui/otp-input";
import { OTPInput as OTPInputWrapper } from "../vega/ui/vega/parts/otp-input";

const sizes = ["sm", "md", "lg"] as const;

function Code(props: Parameters<typeof OTPInput>[0]) {
  return (
    <OTPInput maxLength={3} aria-label="Code" {...props}>
      <OTPInputGroup>
        <OTPInputSlot index={0} />
        <OTPInputSlot index={1} />
        <OTPInputSlot index={2} />
      </OTPInputGroup>
    </OTPInput>
  );
}

function root(container: HTMLElement, slot: string) {
  return container.querySelector(`[data-slot="${slot}"]`)!;
}

function expectNoLook(element: Element) {
  expect(element.hasAttribute("data-size")).toBe(false);
  expect(element.hasAttribute("data-variant")).toBe(false);
  expect(element.hasAttribute("data-icon-only")).toBe(false);
}

describe("Avatar", () => {
  test("writes nothing without a size, the same DOM as ui-sdk's", () => {
    const { container } = render(<Avatar><AvatarFallback>IM</AvatarFallback></Avatar>);
    expectNoLook(root(container, "avatar"));
    const sdk = render(<sdkAvatar.Avatar><sdkAvatar.AvatarFallback>IM</sdkAvatar.AvatarFallback></sdkAvatar.Avatar>);
    expect(container.innerHTML).toBe(sdk.container.innerHTML);
  });

  test.each(sizes)("size=%s writes data-size", (size) => {
    const { container } = render(<Avatar size={size}><AvatarFallback>IM</AvatarFallback></Avatar>);
    expect(root(container, "avatar").getAttribute("data-size")).toBe(size);
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(<Avatar size="lg" data-size="sm"><AvatarFallback>IM</AvatarFallback></Avatar>);
    expect(root(container, "avatar").getAttribute("data-size")).toBe("sm");
  });

  test("still swaps the fallback for the image once it loads", () => {
    const onLoadingStatusChange = vi.fn();
    const { container } = render(
      <Avatar size="sm" onLoadingStatusChange={onLoadingStatusChange}>
        <AvatarImage src="https://example.test/a.png" alt="" />
        <AvatarFallback>IM</AvatarFallback>
      </Avatar>,
    );
    const image = container.querySelector("img");
    if (image) fireEvent.load(image);
    expect(onLoadingStatusChange).toHaveBeenLastCalledWith("loaded", expect.anything());
    expect(root(container, "avatar").getAttribute("data-size")).toBe("sm");
  });

  test("renders on the server", () => {
    expect(renderToString(<Avatar><AvatarFallback>IM</AvatarFallback></Avatar>)).not.toContain("data-size");
    expect(renderToString(<Avatar size="md"><AvatarFallback>IM</AvatarFallback></Avatar>)).toContain('data-size="md"');
    expect(renderToString(<Avatar size="lg" data-size="sm"><AvatarFallback>IM</AvatarFallback></Avatar>)).toContain(
      'data-size="sm"',
    );
  });

  test("the primitive keeps an author's data-size", () => {
    const html = checkServer(avatar, {}, `<root data-size="lg"><fallback>IM</fallback></root>`);
    expect(html).toContain('data-size="lg"');
  });

  test("the entry shadows only Avatar", () => {
    expect(avatarEntry.Avatar).toBe(AvatarWrapper);
    expect(avatarEntry.Avatar).not.toBe(sdkAvatar.Avatar);
    for (const [key, value] of Object.entries(sdkAvatar)) {
      if (key !== "Avatar") expect(avatarEntry[key as keyof typeof avatarEntry]).toBe(value);
    }
  });

  test("types narrow size to the scale", () => {
    const ok = <Avatar size="sm" />;
    // @ts-expect-error not a step
    const xl = <Avatar size="xl" />;
    const raw = <Avatar data-size="lg" />;
    expect([ok, xl, raw]).toHaveLength(3);
  });
});

describe("OTPInput", () => {
  test("writes nothing without a size, the same DOM as ui-sdk's", () => {
    const { container } = render(<Code />);
    expectNoLook(root(container, "otp-input"));
    const sdk = render(
      <sdkOtp.OTPInput maxLength={3} aria-label="Code">
        <sdkOtp.OTPInputGroup>
          <sdkOtp.OTPInputSlot index={0} />
          <sdkOtp.OTPInputSlot index={1} />
          <sdkOtp.OTPInputSlot index={2} />
        </sdkOtp.OTPInputGroup>
      </sdkOtp.OTPInput>,
    );
    const strip = (html: string) => html.replace(/ id="[^"]*"/g, "");
    expect(strip(container.innerHTML)).toBe(strip(sdk.container.innerHTML));
  });

  test.each(sizes)("size=%s writes data-size on the root", (size) => {
    const { container } = render(<Code size={size} />);
    expect(root(container, "otp-input").getAttribute("data-size")).toBe(size);
    expect(root(container, "otp-input-control").hasAttribute("data-size")).toBe(false);
  });

  test("a raw data-size beats the prop", () => {
    const { container } = render(<Code size="lg" data-size="sm" />);
    expect(root(container, "otp-input").getAttribute("data-size")).toBe("sm");
  });

  test("still takes typing", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Code size="lg" onValueChange={onValueChange} />);
    const control = root(container, "otp-input-control") as HTMLInputElement;
    fireEvent.input(control, { target: { value: "12" } });
    expect(onValueChange).toHaveBeenLastCalledWith("12", expect.anything());
    const filled = container.querySelectorAll('[data-slot="otp-input-slot"][data-filled]');
    expect(filled).toHaveLength(2);
  });

  test("renders on the server", () => {
    expect(renderToString(<Code />)).not.toContain("data-size");
    expect(renderToString(<Code size="md" />)).toContain('data-size="md" data-slot="otp-input"');
    expect(renderToString(<Code size="lg" data-size="sm" />)).toContain('data-size="sm"');
  });

  test("the primitive keeps an author's data-size", () => {
    const html = checkServer(
      otpInput,
      { maxLength: 2 },
      `<root data-size="sm"><group><slot index="0"></slot><slot index="1"></slot></group><control></control></root>`,
    );
    expect(html).toContain('data-size="sm"');
  });

  test("the entry shadows only OTPInput", () => {
    expect(otpEntry.OTPInput).toBe(OTPInputWrapper);
    expect(otpEntry.OTPInput).not.toBe(sdkOtp.OTPInput);
    for (const [key, value] of Object.entries(sdkOtp)) {
      if (key !== "OTPInput") expect(otpEntry[key as keyof typeof otpEntry]).toBe(value);
    }
  });

  test("types narrow size to the scale", () => {
    const ok = <OTPInput maxLength={4} size="lg" />;
    // @ts-expect-error not a step
    const xl = <OTPInput maxLength={4} size="xl" />;
    const raw = <OTPInput maxLength={4} data-size="sm" />;
    expect([ok, xl, raw]).toHaveLength(3);
  });
});
