import { type Metadata } from "next"
import Link from "next/link"

import {
  PageActions,
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

import { AudienceAnalytics } from "./audience-analytics"
import { LazyPreview } from "./components/lazy-preview"

import "./style.css"

import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

const title = "Editorial examples"
const description =
  "Explore dashboards, articles and media libraries built with Vega."

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
}

export default function EditorialPage() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading className="text-[2.875rem] tracking-tight!">
          {title}
        </PageHeaderHeading>
        <PageHeaderDescription className="max-w-2xl text-pretty md:text-balance">
          {description}
        </PageHeaderDescription>
        <PageActions className="**:[.container]:justify-start">
          <Button render={<Link href="/create" />} size="sm">
            Open in shadcn/create
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </PageActions>
      </PageHeader>

      <div className="container-wrapper flex flex-1 flex-col section-soft px-0 md:flex md:px-2 md:py-12">
        <div className="container flex flex-1 flex-col gap-10 px-0 3xl:max-w-[2000px] md:px-6">
          <AudienceAnalytics />
          <LazyPreview name="articleDirectory" />
          <LazyPreview name="emptyState" />
          <LazyPreview name="editArticle" />
          <LazyPreview name="mediaLibrary" />
          <LazyPreview name="mediaLibraryTable" />
        </div>
      </div>
    </>
  )
}
