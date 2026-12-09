import Link from "next/link"

import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/styles/ui-sdk-vega/ui/card"

export const metadata = { title: "Design system v2" }

const catalog = [
  {
    title: "Components",
    href: "/docs/components",
    description:
      "Use shadcn’s ui-sdk implementation wherever upstream supplies it. Retain its composition, variant names, examples and installation workflow.",
  },
  {
    title: "Charts",
    href: "/charts/area",
    description:
      "Bring over the Recharts examples for area, bar, line, pie, radar, radial and tooltip charts. Share the series colors with installed components.",
  },
  {
    title: "Blocks",
    href: "/blocks",
    description:
      "Make the upstream dashboard, sidebars, sign-in and sign-up screens available as working previews and multi-file installs.",
  },
]

export default function PlanPage() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>Design system v2</PageHeaderHeading>
        <PageHeaderDescription>
          The shadcn component catalog, charts and application blocks, with
          Vega’s dark surfaces, control sizes and Phosphor icons.
        </PageHeaderDescription>
      </PageHeader>
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-6 pb-12">
        <section className="grid gap-4" aria-labelledby="catalog">
          <h2 id="catalog" className="text-2xl font-semibold tracking-tight">
            Catalog
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {catalog.map(({ title, href, description }) => (
              <Card key={href}>
                <CardHeader>
                  <CardTitle>
                    <h3>
                      <Link
                        className="underline-offset-4 hover:underline"
                        href={href}
                      >
                        {title}
                      </Link>
                    </h3>
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
        <section className="typeset max-w-prose">
          <h2>Visual direction</h2>
          <p>
            Use original Onest for interface text, IBM Plex Mono for code, and
            Phosphor for icons. The web components use the Vega palette and
            hairline borders. Choose the site font in Appearance. The Corner
            radius field edits the shared <code>--radius</code> in pixels. A
            value of zero gives square corners.
          </p>
          <h2>Web registry</h2>
          <ol>
            <li>
              Use the public shadcn fork as the source for the docs app and
              component registry.
            </li>
            <li>
              Consolidate the upstream examples into the Vega catalog, retaining
              specialized upstream implementations where a demo depends on their
              API.
            </li>
            <li>
              Generate the themed source and installation payloads together.
              Exercise component, chart and multi-file block installs in a fresh
              consumer.
            </li>
          </ol>
          <h2>Native catalog</h2>
          <ol>
            <li>
              <strong>Apple catalog.</strong> A standalone SwiftUI app brings
              Vega’s existing native controls, typography, and motion into a Mac
              sidebar and an iPhone list. The Appearance screen previews corner
              radius in points. The app runs offline.
            </li>
            <li>
              <strong>Next milestone.</strong> Compare one end-to-end example on
              web, iPhone, and Mac. Use a settings panel with a text field,
              select, and confirmation dialog to check input, dismissal, and
              keyboard focus.
            </li>
            <li>
              <strong>React Native pilot.</strong> When an Android or React
              Native app is ready to use the library, bring over the shared
              design tokens and build a button, text field, and select. Verify
              the pilot in a consuming app before expanding to charts and
              blocks.
            </li>
          </ol>
        </section>
        <nav aria-label="Explore Vega" className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            render={<Link href="/docs/components/button" />}
          >
            Button docs
          </Button>
          <Button
            variant="outline"
            render={<Link href="/examples/dashboard" />}
          >
            Dashboard example
          </Button>
          <Button variant="outline" render={<Link href="/docs/installation" />}>
            Installation
          </Button>
        </nav>
      </div>
    </>
  )
}
