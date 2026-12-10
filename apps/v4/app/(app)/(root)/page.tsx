import Link from "next/link"

import { siteConfig } from "@/lib/config"
import { pageMetadata } from "@/lib/metadata"
import {
  PageActions,
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

import { CardsDemo } from "./cards"

const title = siteConfig.name
const description = siteConfig.description

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteConfig.url}/#website`,
  url: siteConfig.url,
  name: siteConfig.name,
  alternateName: "Vega Design System",
  description: siteConfig.description,
  inLanguage: "en-US",
  image: new URL(siteConfig.ogImage, siteConfig.url).toString(),
  sameAs: [siteConfig.links.github],
}

export const dynamic = "force-static"
export const revalidate = false

export const metadata = pageMetadata({ path: "/", title, description })

export default function IndexPage() {
  return (
    <div className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHeader className="md:**:[.container]:pb-8 lg:**:[.container]:pb-12">
        <PageHeaderHeading className="max-w-4xl">{title}</PageHeaderHeading>
        <PageHeaderDescription>{description}</PageHeaderDescription>
        <PageActions>
          <Button
            render={<Link href="/docs/installation" />}
            className="h-[35px]"
          >
            Get Started
          </Button>
          <Button render={<Link href="/docs/components" />} variant="secondary">
            View Components
          </Button>
        </PageActions>
      </PageHeader>
      <div className="container-wrapper flex-1 p-0">
        <div className="container overflow-hidden md:px-0 lg:max-w-none">
          <section aria-label="Component examples">
            <CardsDemo />
          </section>
        </div>
      </div>
    </div>
  )
}
