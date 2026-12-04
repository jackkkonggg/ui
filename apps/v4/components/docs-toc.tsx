"use client"

import * as React from "react"

type TocItem = { title: string; url: string; depth: number }

function useActiveItem(itemIds: string[], ref: React.RefObject<HTMLElement | null>) {
  const [activeId, setActiveId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const nav = ref.current
    if (!nav || !itemIds.length) return
    if (CSS.supports("scroll-target-group: auto") && CSS.supports("selector(:target-current)")) {
      let frame = 0
      function syncActive() {
        cancelAnimationFrame(frame)
        // The native marker updates after layout in the frame that scrolls.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            const link = nav?.querySelector<HTMLAnchorElement>("a:target-current")
            setActiveId(link?.hash.slice(1) ?? itemIds[0])
          })
        })
      }
      syncActive()
      document.addEventListener("scrollend", syncActive)
      window.addEventListener("hashchange", syncActive)
      window.addEventListener("resize", syncActive)
      return () => {
        cancelAnimationFrame(frame)
        document.removeEventListener("scrollend", syncActive)
        window.removeEventListener("hashchange", syncActive)
        window.removeEventListener("resize", syncActive)
      }
    }

    const headings = itemIds.map((id) => document.getElementById(id)).filter((node) => node !== null)
    const syncActive = () => {
      let active = headings[0]
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > window.innerHeight * 0.22) break
        active = heading
      }
      setActiveId(active?.id ?? null)
    }
    const observer = new IntersectionObserver(syncActive, { rootMargin: "0px 0px -78% 0px" })
    headings.forEach((heading) => observer.observe(heading))
    syncActive()
    return () => observer.disconnect()
  }, [itemIds, ref])
  return activeId
}

export function DocsTableOfContents({ toc }: { toc: TocItem[] }) {
  const ref = React.useRef<HTMLElement>(null)
  const ids = React.useMemo(() => toc.map((item) => item.url.slice(1)), [toc])
  const active = useActiveItem(ids, ref)

  return (
    <nav aria-label="On this page" className="docs-toc" ref={ref}>
      <h2>On this page</h2>
      {toc.map((item) => (
        <a
          href={item.url}
          key={item.url}
          aria-current={item.url === `#${active}` ? "location" : undefined}
          data-depth={item.depth}
        >
          {item.title}
        </a>
      ))}
    </nav>
  )
}
