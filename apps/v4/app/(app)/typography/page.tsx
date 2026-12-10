import Link from "next/link"

import { pageMetadata } from "@/lib/metadata"
import {
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"

import { TypographyWorkbench } from "./typography-workbench"

export const metadata = pageMetadata({
  path: "/typography",
  title: "Typography",
  description:
    "Inspect Vega’s web typography roles, responsive sizes, weights, letter spacing, and OpenType features.",
})

export default function TypographyPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-8 sm:pt-12">
      <header className="mb-6 space-y-2 sm:mb-8">
        <PageHeaderHeading>Typography</PageHeaderHeading>
        <PageHeaderDescription className="text-pretty text-muted-foreground">
          Vega uses Onest for interface text and{" "}
          <span className="font-mono">IBM Plex Mono</span> for code, metadata,
          and numeric readouts. Onest spans weights 100–900. The web theme loads
          IBM Plex Mono Medium (500) and Semibold (600).
        </PageHeaderDescription>
        <nav
          aria-label="Typography resources"
          className="flex flex-wrap gap-x-5 gap-y-2"
          data-vega-type="label-sm"
        >
          <Link
            href="/docs/typography-rules"
            className="underline underline-offset-4"
          >
            Typography rules
          </Link>
          <a href="#onest-playground" className="underline underline-offset-4">
            Explore Onest’s OpenType features
          </a>
        </nav>
      </header>
      <TypographyWorkbench />
    </div>
  )
}
