"use client"

import { lazy, Suspense } from "react"
import { examples } from "@/vega/example-loaders"
import { ButtonExample } from "@/components/docs-content-button-example"

const demos = Object.fromEntries(Object.entries(examples).map(([slug, load]) => [slug, lazy(load)]))

export function ComponentPreview({ name, simple = false }: { name: string; simple?: boolean }) {
  if (simple && name === "button") {
    return <ButtonExample />
  }
  const Demo = demos[name]
  return <Suspense fallback={<p className="docs-demo-loading">Loading preview…</p>}><Demo /></Suspense>
}
