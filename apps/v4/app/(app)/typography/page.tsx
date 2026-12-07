import type { Metadata } from "next"

import {
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"

import { TypographyWorkbench } from "./typography-workbench"

export const metadata: Metadata = {
  title: "Typography",
  description:
    "Explore Vega’s typography roles and customize Onest’s OpenType features.",
}

export default function TypographyPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-8 sm:pt-12">
      <header className="mb-6 space-y-2 sm:mb-8">
        <PageHeaderHeading>Typography</PageHeaderHeading>
        <PageHeaderDescription className="text-pretty text-muted-foreground">
          Vega uses Onest for interface text and{" "}
          <code className="font-mono">IBM Plex Mono</code> for code. Explore the
          type scale and tune Onest’s letterforms and figures.
        </PageHeaderDescription>
      </header>
      <TypographyWorkbench />
    </div>
  )
}
