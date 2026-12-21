"use client"

import * as React from "react"

import {
  useTranslation,
  type Translations,
} from "@/components/language-selector"
import {
  Skeleton,
  TextLineSkeleton,
} from "@/styles/ui-sdk-vega/ui-rtl/skeleton"

const translations: Translations = {
  en: {
    dir: "ltr",
    values: {},
  },
  ar: {
    dir: "rtl",
    values: {},
  },
  he: {
    dir: "rtl",
    values: {},
  },
}

export function SkeletonRtl() {
  const { dir } = useTranslation(translations, "ar")

  return (
    <div className="flex items-center gap-4" dir={dir}>
      <Skeleton className="h-12 w-12" />
      <div className="space-y-2">
        <TextLineSkeleton type="body" width="250px" />
        <TextLineSkeleton type="metadata" width="200px" />
      </div>
    </div>
  )
}
