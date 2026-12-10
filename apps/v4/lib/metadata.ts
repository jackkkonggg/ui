import type { Metadata } from "next"

import { siteConfig } from "./config"
import { absoluteUrl } from "./utils"

export function pageMetadata({
  path,
  title,
  description,
  type = "website",
}: {
  path: string
  title: string
  description: string
  type?: "website" | "article"
}): Metadata {
  const pageTitle =
    title === siteConfig.name ? title : `${title} | ${siteConfig.name}`
  const canonical = absoluteUrl(path)
  const card = new URL(
    path === "/" ? siteConfig.ogImage : "/og",
    siteConfig.url
  )
  if (path !== "/") {
    card.searchParams.set("title", title)
    card.searchParams.set("description", description)
  }
  const images = [
    { url: card.toString(), width: 1200, height: 630, alt: pageTitle },
  ]

  return {
    title: { absolute: pageTitle },
    description,
    alternates: { canonical },
    openGraph: {
      type,
      locale: "en_US",
      url: canonical,
      title: pageTitle,
      description,
      siteName: siteConfig.name,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images,
    },
  }
}
