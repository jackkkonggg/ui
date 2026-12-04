import { renderElement, type PartProps } from "@ui-sdk/react/primitive";

/**
 * Styles the plain HTML inside it, like rendered Markdown: headings, paragraphs, lists, quotes,
 * tables and inline code, in Vega's type roles. Components inside it keep their own look.
 */
export function Typeset({ render, ...props }: PartProps<"div">) {
  return renderElement("div", { "data-slot": "typeset", ...props }, render);
}
