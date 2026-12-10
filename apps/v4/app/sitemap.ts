import type { MetadataRoute } from "next"

import { registryCategories } from "@/lib/categories"
import { examplePages, siteConfig } from "@/lib/config"
import { listedDocUrls } from "@/lib/source"

const chartTypes = ["area", "bar", "line", "pie", "radar", "radial", "tooltip"]

export default function sitemap(): MetadataRoute.Sitemap {
  const urls = [
    "/",
    "/blocks",
    "/v2-plan.html",
    ...listedDocUrls,
    ...examplePages.map((page) => page.href),
    ...registryCategories.map((category) => `/blocks/${category.slug}`),
    ...chartTypes.map((type) => `/charts/${type}`),
  ]

  return [...new Set(urls)].map((path) => ({
    url: new URL(path, siteConfig.url).toString(),
  }))
}
