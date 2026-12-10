import { pageMetadata } from "@/lib/metadata"
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
} from "@/components/page-header"

import { AudienceAnalytics } from "./audience-analytics"
import { LazyPreview } from "./components/lazy-preview"

import "./style.css"

const title = "Editorial examples"
const description =
  "Explore dashboards, articles and media libraries built with Vega."

export const metadata = pageMetadata({
  path: "/examples/editorial",
  title,
  description,
})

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
