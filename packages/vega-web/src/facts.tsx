import type { CSSProperties, ReactNode } from "react"

const inset = "calc(1.4em + 1px)"

export type FactsProps = {
  items: readonly ReactNode[]
  className?: string
  fontSize?: number
  ruleColor?: string
}

/** The negative inset clips the leading rule on every wrapped row, in either direction. */
export function Facts({ items, className, fontSize, ruleColor }: FactsProps) {
  const shown = items.filter(
    (item) => item != null && typeof item !== "boolean" && item !== ""
  )
  if (!shown.length) return null

  const line: CSSProperties & { "--fact-rule"?: string } = {
    fontSize,
    "--fact-rule": ruleColor,
    marginInlineStart: `calc(-1 * ${inset})`,
  }
  return (
    <span
      data-slot="facts"
      className={["flex min-w-0 overflow-x-clip", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        className="flex min-w-0 flex-wrap items-center gap-y-1"
        style={line}
      >
        {shown.map((item, index) => (
          <span
            key={index}
            className="relative flex items-center whitespace-nowrap before:absolute before:start-[0.7em] before:top-1/2 before:h-[0.95em] before:w-px before:-translate-y-1/2 before:bg-[var(--fact-rule,currentColor)] before:opacity-30"
            style={{ paddingInlineStart: inset }}
          >
            {item}
          </span>
        ))}
      </span>
    </span>
  )
}
