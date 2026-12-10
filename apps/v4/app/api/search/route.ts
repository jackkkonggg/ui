import { createFromSource } from "fumadocs-core/search/server"

import { listedDocUrls, source } from "@/lib/source"

export const { GET } = createFromSource({
  ...source,
  getPages: () =>
    source.getPages().filter((page) => listedDocUrls.has(page.url)),
})
