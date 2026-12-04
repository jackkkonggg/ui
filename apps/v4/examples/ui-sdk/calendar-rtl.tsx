"use client"

import { todayDate } from "@ui-sdk/core/date"

import {
  useTranslation,
  type Translations,
} from "@/components/language-selector"
import { Calendar } from "@/styles/ui-sdk-vega/ui-rtl/calendar"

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

export function CalendarRtl() {
  const { dir, language } = useTranslation(translations, "ar")

  return (
    <Calendar
      mode="single"
      deselectable
      defaultValue={todayDate()}
      className="rounded-lg border [--cell-size:--spacing(9)]"
      captionLayout="dropdown"
      dir={dir}
      locale={language}
    />
  )
}
