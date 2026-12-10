import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { getComponent } from "@/examples/__components__"
import { ExamplesIndex } from "@/examples/__index__"

import { pageMetadata } from "@/lib/metadata"

export const dynamicParams = true
export const revalidate = 3600

function getExample(base: string, name: string) {
  const item = ExamplesIndex[base]?.[name]
  const Component = getComponent(base, name)
  if (!item || !Component) {
    return null
  }
  return { item, Component }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ base: string; name: string }>
}): Promise<Metadata> {
  const { base, name } = await params
  const example = getExample(base, name)

  if (!example) {
    return {}
  }

  const title = example.item.name
  return pageMetadata({
    path: `/examples/${base}/${name}`,
    title,
    description: `Interactive preview of the ${title} example in Vega Design.`,
  })
}

export default async function ExamplePage({
  params,
}: {
  params: Promise<{ base: string; name: string }>
}) {
  const { base, name } = await params
  const example = getExample(base, name)

  if (!example) {
    return notFound()
  }

  const { Component } = example

  return <Component />
}
