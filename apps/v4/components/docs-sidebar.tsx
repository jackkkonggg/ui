"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavigationGroup } from "@/components/docs-navigation"
import { DOCS_SIDEBAR_SCROLL_STORAGE_KEY } from "@/lib/docs-sidebar-scroll"

function readScrollState() {
  try {
    return JSON.parse(
      sessionStorage.getItem(DOCS_SIDEBAR_SCROLL_STORAGE_KEY) ?? ""
    ) as { pathname: string; scrollTop: number }
  } catch {
    return null
  }
}

function saveScrollState(container: HTMLElement) {
  try {
    sessionStorage.setItem(
      DOCS_SIDEBAR_SCROLL_STORAGE_KEY,
      JSON.stringify({ pathname: location.pathname, scrollTop: container.scrollTop })
    )
  } catch {}
}

export function DocsLinks({
  groups,
  onNavigate,
}: {
  groups: NavigationGroup[]
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  return (
    <nav aria-label="Documentation" className="docs-links">
      {groups.map((group) => (
        <div className="docs-link-group" key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.links.map(({ title, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  aria-current={pathname === href ? "page" : undefined}
                  data-active={pathname === href}
                  onNavigate={onNavigate}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function DocsSidebar({ groups }: { groups: NavigationGroup[] }) {
  const pathname = usePathname()
  const contentRef = React.useRef<HTMLElement>(null)

  React.useLayoutEffect(() => {
    const container = contentRef.current
    if (!container || !container.clientHeight) return

    const saved = readScrollState()
    if (saved?.pathname === pathname) {
      container.scrollTop = saved.scrollTop
    } else {
      const active = container.querySelector<HTMLElement>('[aria-current="page"]')
      if (active) {
        const bounds = container.getBoundingClientRect()
        const item = active.getBoundingClientRect()
        if (item.top < bounds.top || item.bottom > bounds.bottom) {
          container.scrollTop += item.top - bounds.top - (container.clientHeight - item.height) / 2
        }
      }
    }
    saveScrollState(container)
  }, [pathname])

  return (
    <aside
      ref={contentRef}
      aria-label="Documentation sidebar"
      className="docs-sidebar"
      data-docs-sidebar-content=""
      onScroll={(event) => saveScrollState(event.currentTarget)}
    >
      <DocsLinks groups={groups} />
    </aside>
  )
}
