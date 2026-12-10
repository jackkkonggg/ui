import { docs } from "@/.source/server"
import { loader } from "fumadocs-core/source"

import { getPagesFromFolder } from "@/lib/page-tree"

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
})

export const docsNavigation = source.pageTree.children.flatMap((group) => {
  if (group.type !== "folder") return []
  const pages = getPagesFromFolder(group, "ui-sdk")
  return [
    {
      label: String(group.name),
      items: pages.map((page) => ({
        href: page.url,
        label: String(page.name),
      })),
    },
  ]
})

export type DocsNavigation = typeof docsNavigation

export const listedDocUrls = new Set([
  "/docs/components",
  ...docsNavigation.flatMap((group) => group.items.map((item) => item.href)),
])
