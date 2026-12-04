import { mergeProps, renderElement, type PartProps } from "@ui-sdk/react/primitive";
import type { ReactNode } from "react";

export type CodeBlockDensity = "sm" | "md";

export type CodeBlockProps = PartProps<"div"> & {
  variant?: "default" | "destructive";
  /** Padding and type size: "sm" for tool output in tight spaces. Default "md". */
  density?: CodeBlockDensity;
  /** @deprecated Use `density` ("default" is `density="md"`). Removed in 0.5.0. */
  size?: "default" | "sm";
};

export function CodeBlock({ variant, density, size, render, ...props }: CodeBlockProps) {
  return renderElement(
    "div",
    {
      "data-slot": "code-block",
      "data-variant": variant === "destructive" ? "destructive" : undefined,
      "data-size": density === undefined && size === "sm" ? "sm" : undefined,
      "data-density": density,
      ...props,
    },
    render,
  );
}

export function CodeBlockHeader({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "code-block-header", ...props }, render);
}

/** A filename or a label, with an optional icon. It truncates. */
export function CodeBlockTitle({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "code-block-title", ...props }, render);
}

/** Buttons at the end of the header. Placed straight in `CodeBlock`, they float over the code. */
export function CodeBlockActions({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "code-block-actions", ...props }, render);
}

export function CodeBlockFooter({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "code-block-footer", ...props }, render);
}

type ContentProps = Omit<PartProps<"pre">, "children"> & {
  children?: ReactNode;
  wrap?: boolean;
  lineNumbers?: boolean;
  startLine?: number;
};

/**
 * The code, as a string or as `CodeBlockLine`s. It scrolls sideways unless `wrap` is set, and
 * takes focus so it scrolls by keyboard. `lineNumbers` splits a string into numbered lines.
 */
export function CodeBlockContent({ wrap, lineNumbers, startLine = 1, children, render, ...props }: ContentProps) {
  const code =
    lineNumbers && typeof children === "string"
      ? children
          .replace(/\n$/, "")
          .split("\n")
          .map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
      : children;

  return renderElement(
    "pre",
    mergeProps(
      {
        "data-slot": "code-block-content",
        "data-wrap": wrap ? "" : undefined,
        "data-numbered": lineNumbers ? "" : undefined,
        dir: "ltr",
        tabIndex: 0,
        style: { counterReset: `line ${startLine - 1}` },
        children: <code data-slot="code-block-code">{code}</code>,
      },
      props,
    ),
    render,
  );
}

type LineVariant = "default" | "added" | "removed" | "highlighted";

/** One line. `added` and `removed` mark a diff; `highlighted` picks a line out. */
export function CodeBlockLine({
  variant,
  children,
  render,
  ...props
}: Omit<PartProps<"span">, "children"> & { children?: ReactNode; variant?: LineVariant }) {
  // A blank line holds a newline, or copying a selection drops it.
  const empty = children === undefined || children === null || children === "" || (Array.isArray(children) && children.length === 0);
  const content: ReactNode = empty ? "\n" : children;

  return renderElement(
    "span",
    {
      "data-slot": "code-block-line",
      "data-variant": variant === "default" ? undefined : variant,
      ...props,
      children: <span data-slot="code-block-line-content">{content}</span>,
    },
    render,
  );
}
