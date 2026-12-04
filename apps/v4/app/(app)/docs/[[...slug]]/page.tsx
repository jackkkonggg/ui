import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft"
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight"
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight"
import { DocsCopyPage } from "@/components/docs-copy-page"
import { getDocsContent } from "@/components/docs-content"
import { DocsTableOfContents } from "@/components/docs-toc"
import { docsPages, docUrl, getDocPage, getHeadings, sectionId } from "@/lib/vega-docs"
import "@/components/docs-content.css"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

type PageProps = { params: Promise<{ slug?: string[] }> }

export function generateStaticParams() {
  return docsPages.map(({ path }) => ({ slug: path ? path.split("/") : [] }))
}

export async function generateMetadata({ params }: PageProps) {
  const doc = getDocPage((await params).slug)
  if (!doc) notFound()
  return { title: doc.title, description: doc.description }
}

export default async function Page({ params }: PageProps) {
  const doc = getDocPage((await params).slug)
  if (!doc) notFound()
  const { markdown, content } = await getDocsContent(doc.path, doc.component)
  const toc = getHeadings(doc.path, doc.component).map((title) => ({ title, url: "#" + sectionId(title), depth: 2 }))
  return (
    <div data-slot="docs" className="docs-page">
      <div className="docs-page-column">
        <article className="docs-page-inner">
          <nav className="docs-breadcrumb" aria-label="Breadcrumb">
            <Link href="/docs">Docs</Link>
            <CaretRight aria-hidden />
            {doc.component && <><Link href="/docs/components">Components</Link><CaretRight aria-hidden /></>}
            <span aria-current="page">{doc.title}</span>
          </nav>
          <header className="docs-article-header">
            <div className="docs-title-row">
              <h1>{doc.title}</h1>
              <div className="docs-nav">
                <DocsCopyPage page={`# ${doc.title}\n\n${doc.description}\n\n${markdown}`} />
                {doc.previous && <Link href={docUrl(doc.previous.path)} className="docs-arrow" aria-label={`Previous: ${doc.previous.title}`} title={doc.previous.title}><ArrowLeft aria-hidden /></Link>}
                {doc.next && <Link href={docUrl(doc.next.path)} className="docs-arrow" aria-label={`Next: ${doc.next.title}`} title={doc.next.title}><ArrowRight aria-hidden /></Link>}
              </div>
            </div>
            <p className="docs-description">{doc.description}</p>
          </header>
          <div className="typeset docs-body">{content}</div>
          <nav className="docs-neighbours" aria-label="Previous and next pages">
            {doc.previous && <Link href={docUrl(doc.previous.path)} rel="prev"><ArrowLeft aria-hidden /> {doc.previous.title}</Link>}
            {doc.next && <Link href={docUrl(doc.next.path)} rel="next">{doc.next.title} <ArrowRight aria-hidden /></Link>}
          </nav>
        </article>
      </div>
      <aside className="docs-page-rail"><DocsTableOfContents toc={toc} /></aside>
    </div>
  )
}
