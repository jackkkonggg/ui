/* eslint-disable react-hooks/static-components */
import * as React from "react"
import { type Metadata } from "next"
import { notFound } from "next/navigation"

import { pageMetadata } from "@/lib/metadata"
import {
  getDemoComponent,
  getDemoItem,
  getRegistryComponent,
  getRegistryItem,
} from "@/lib/registry"
import { getStyle, type Style } from "@/registry/_legacy-styles"

import { ComponentPreview } from "./component-preview"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = true

const getCachedPreview = React.cache(
  async (name: string, styleName: Style["name"]) => {
    const registryItem = await getRegistryItem(name, styleName)
    if (registryItem) {
      return {
        item: registryItem,
        Component: getRegistryComponent(name, styleName),
      }
    }
    const item = await getDemoItem(name, styleName)
    return { item, Component: getDemoComponent(name, styleName) }
  }
)

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    style: string
    name: string
  }>
}): Promise<Metadata> {
  const { style: styleName, name } = await params
  const style = getStyle(styleName)

  if (!style) {
    return {}
  }

  const { item } = await getCachedPreview(name, style.name)

  if (!item) {
    return {}
  }

  const title = item.title ?? item.name
  return pageMetadata({
    path: `/view/${style.name}/${item.name}`,
    title,
    description:
      item.description || `Interactive preview of ${title} in Vega Design.`,
  })
}

export function generateStaticParams() {
  return []
}

export default async function BlockPage({
  params,
}: {
  params: Promise<{
    style: string
    name: string
  }>
}) {
  const { style: styleName, name } = await params
  const style = getStyle(styleName)

  if (!style) {
    return notFound()
  }

  const { item, Component } = await getCachedPreview(name, style.name)

  if (!item || !Component) {
    return notFound()
  }

  return (
    <ComponentPreview>
      <Component />
    </ComponentPreview>
  )
}
