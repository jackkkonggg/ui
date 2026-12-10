import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactNode,
} from "react"
import Roadmap from "@/public/roadmap/vega-v2.md"
import { CaretDownIcon, DownloadSimpleIcon } from "@phosphor-icons/react/ssr"

import { pageMetadata } from "@/lib/metadata"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

import "./plan.css"

export const metadata = pageMetadata({
  path: "/v2-plan.html",
  title: "V2 implementation plan",
  description:
    "The roadmap for building and testing Vega’s web components and preparing its shared packages for React Native.",
})

function elements(children: ReactNode) {
  return Children.toArray(children).filter(
    isValidElement<{ children: ReactNode }>
  )
}

function Steps({ start = 1, children }: ComponentProps<"ol">) {
  return (
    <ol className="plan-steps" start={start}>
      {elements(children).map((item, index) => {
        const number = Number(start) + index
        const [heading, ...body] = elements(item.props.children)
        return (
          <li key={number}>
            <details id={`step-${number}`} open={number === 1}>
              <summary>
                <span className="plan-number" aria-hidden="true">
                  {String(number).padStart(2, "0")}
                </span>
                <span>{heading.props.children}</span>
                <CaretDownIcon size={16} aria-hidden="true" />
              </summary>
              <div className="plan-step-body">{body}</div>
            </details>
          </li>
        )
      })}
    </ol>
  )
}

function Baseline({ children }: ComponentProps<"blockquote">) {
  return (
    <Card size="sm" className="plan-baseline">
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export default function PlanPage() {
  return (
    <div className="plan-page">
      <article className="vega-plan" aria-label="Vega v2 implementation plan">
        <Roadmap components={{ ol: Steps, blockquote: Baseline }} />
        <footer className="plan-links">
          <Button
            variant="outline"
            size="sm"
            render={<a href="/roadmap/vega-v2.md" download />}
          >
            <DownloadSimpleIcon aria-hidden="true" /> Markdown
          </Button>
          <nav aria-label="Vega documentation">
            <a href="/roadmap/vega-v2.html" download>
              Save HTML
            </a>
            <a href="/examples/settings">Settings example</a>
            <a href="/docs/components">Components</a>
            <a href="/charts/area">Charts</a>
            <a href="/blocks">Blocks</a>
            <a href="/typography">Typography</a>
            <a href="/docs/installation">Installation</a>
          </nav>
        </footer>
      </article>
    </div>
  )
}
