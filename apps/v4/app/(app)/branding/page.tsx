import Image from "next/image"
import Link from "next/link"
import { DownloadSimpleIcon } from "@phosphor-icons/react/ssr"

import { pageMetadata } from "@/lib/metadata"
import {
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"
import { buttonVariants } from "@/styles/ui-sdk-vega/ui/button"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"

export const metadata = pageMetadata({
  path: "/branding",
  title: "Branding",
  description:
    "Download Vega’s wordmark, aperture mark, and app icons. See how Vega uses Onest Bold and pairs its logo with light and dark backgrounds.",
})

function DownloadAsset({ name, children }: { name: string; children: string }) {
  return (
    <a
      href={`/brand/${name}.svg`}
      download
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <DownloadSimpleIcon aria-hidden="true" />
      {children}
    </a>
  )
}

export default function BrandingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 pt-8 pb-16 sm:space-y-10 sm:px-8 sm:pt-12">
      <header className="max-w-2xl space-y-2">
        <PageHeaderHeading>Branding</PageHeaderHeading>
        <PageHeaderDescription className="text-muted-foreground">
          Vega’s wordmark, aperture mark, and app icons. Download the original
          artwork for use on light and dark surfaces.
        </PageHeaderDescription>
      </header>
      <section aria-labelledby="wordmark">
        <Card className="gap-0 py-0">
          <div className="grid sm:grid-cols-2">
            {[
              { label: "On dark", panel: "bg-[#18181b] text-[#fafafa]" },
              { label: "On light", panel: "bg-[#f4f4f5] text-[#18181b]" },
            ].map(({ label, panel }) => (
              <figure
                key={label}
                className={`relative grid min-h-40 place-items-center px-8 sm:min-h-56 lg:min-h-64 ${panel}`}
              >
                <span
                  role="img"
                  aria-label="Vega wordmark"
                  className="aspect-[82/17] w-4/5 max-w-72 bg-current mask-[url(/brand/vega-wordmark.svg)] mask-contain mask-center mask-no-repeat"
                />
                <figcaption
                  data-vega-type="tag"
                  className="absolute bottom-3 left-4"
                >
                  {label}
                </figcaption>
              </figure>
            ))}
          </div>
          <CardContent className="gap-4 border-t py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-1">
              <h2 id="wordmark" data-vega-type="heading">
                Wordmark
              </h2>
              <p data-vega-type="body-sm" className="text-muted-foreground">
                The aperture sits beside VEGA, set in uppercase Onest Bold (700)
                with 0.22em letter spacing. The SVG includes the letter
                outlines.
              </p>
            </div>
            <div>
              <DownloadAsset name="vega-wordmark">Wordmark SVG</DownloadAsset>
            </div>
          </CardContent>
        </Card>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="h-full items-start gap-4">
            <span
              aria-hidden="true"
              className="h-14 w-11 bg-foreground mask-[url(/brand/vega-mark.svg)] mask-contain mask-left mask-no-repeat"
            />
            <div className="space-y-1">
              <h2 data-vega-type="heading">Aperture mark</h2>
              <p data-vega-type="body-sm" className="text-muted-foreground">
                Two bars lean 14° from vertical, like a projector beam through a
                curtain. Use the mark on its own where space is tight.
              </p>
            </div>
            <div className="mt-auto">
              <DownloadAsset name="vega-mark">Mark SVG</DownloadAsset>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="h-full items-start gap-4">
            <div className="flex gap-2">
              <Image
                unoptimized
                src="/brand/vega-icon.svg"
                width={56}
                height={56}
                alt="Vega app icon on charcoal"
                className="rounded-lg"
              />
              <Image
                unoptimized
                src="/brand/vega-icon-light.svg"
                width={56}
                height={56}
                alt="Vega app icon on light gray"
                className="rounded-lg"
              />
            </div>
            <div className="space-y-1">
              <h2 data-vega-type="heading">App icons</h2>
              <p data-vega-type="body-sm" className="text-muted-foreground">
                The square icon keeps the aperture legible in browser tabs,
                bookmarks, and home screens. Each SVG includes its background.
              </p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              <DownloadAsset name="vega-icon">Dark icon SVG</DownloadAsset>
              <DownloadAsset name="vega-icon-light">
                Light icon SVG
              </DownloadAsset>
            </div>
          </CardContent>
        </Card>
      </div>
      <p data-vega-type="body-sm" className="text-muted-foreground">
        See{" "}
        <Link
          href="/typography"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Typography
        </Link>{" "}
        for Vega’s interface weights, spacing, and OpenType settings.
      </p>
    </div>
  )
}
