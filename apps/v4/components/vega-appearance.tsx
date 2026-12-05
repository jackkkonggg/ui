"use client"

import { useId, useLayoutEffect, useRef } from "react"
import { SlidersHorizontalIcon } from "@phosphor-icons/react/ssr"
import { createLocalStorage, createPreference } from "@ui-sdk/core"
import { Preferences, usePreference } from "@ui-sdk/react/preferences"

import { FONT_DEFINITIONS, type FontName } from "@/lib/font-definitions"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Input } from "@/styles/ui-sdk-vega/ui/input"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/styles/ui-sdk-vega/ui/radio-group"

const fontNames = [
  "dm-sans",
  "onest",
  "lato",
  "inter",
  "manrope",
  "source-sans-3",
] as const satisfies readonly FontName[]
const fonts = fontNames.map((name) => {
  const font = FONT_DEFINITIONS.find((item) => item.name === name)!
  return { name, title: font.title, previewVariable: font.previewVariable }
})
const fontPreference = createPreference({
  values: fontNames,
  defaultValue: "dm-sans",
  attribute: "data-vega-font",
  global: true,
  storage: createLocalStorage("vega.docs.font"),
})
const preferences = [fontPreference]
const radiusPreference = createLocalStorage("vega.docs.border-radius")

function applyRadius(value: string | null) {
  const root = document.documentElement
  const radius = value?.trim() ? Number(value) : NaN
  if (Number.isFinite(radius) && radius >= 0) {
    root.style.setProperty("--radius", `${radius}px`)
  } else {
    root.style.removeProperty("--radius")
  }
}

function readRadius() {
  return String(
    parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--radius")
    )
  )
}

export function VegaAppearanceSync() {
  useLayoutEffect(() => {
    applyRadius(radiusPreference.get())
    return radiusPreference.subscribe(applyRadius)
  }, [])
  return <Preferences preferences={preferences} />
}

function RadiusField() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    function sync() {
      if (input.current && input.current !== document.activeElement) {
        input.current.value = readRadius()
      }
    }
    sync()
    return radiusPreference.subscribe((value) => {
      applyRadius(value)
      sync()
    })
  }, [])

  return (
    <div className="flex items-center justify-between gap-3 border-t pt-4">
      <Label htmlFor={id}>
        Corner radius<span className="sr-only"> in pixels</span>
      </Label>
      <div className="relative">
        <Input
          ref={input}
          id={id}
          type="number"
          min={0}
          step="any"
          className="w-24 ps-3 pe-8 tabular-nums"
          onChange={(event) => {
            const field = event.currentTarget
            if (field.value && field.validity.valid) {
              applyRadius(field.value)
              radiusPreference.set(field.value)
            }
          }}
          onBlur={(event) => {
            event.currentTarget.value = readRadius()
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-xs text-muted-foreground"
        >
          px
        </span>
      </div>
    </div>
  )
}

export function VegaAppearancePicker() {
  const { value } = usePreference(fontPreference)
  const fontLabel = useId()

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="sm" />}
        className="extend-touch-target size-8 p-0 sm:w-auto sm:px-2"
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Appearance</span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="max-h-(--available-height) w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto"
      >
        <PopoverTitle>Appearance</PopoverTitle>
        <div className="grid gap-2">
          <span
            id={fontLabel}
            className="text-xs font-medium text-muted-foreground"
          >
            Interface font
          </span>
          <RadioGroup
            aria-labelledby={fontLabel}
            value={value}
            onValueChange={(next) => {
              const font = fonts.find((item) => item.name === next)
              if (font) fontPreference.set(font.name)
            }}
            className="grid-cols-2 gap-1.5"
          >
            {fonts.map((font) => (
              <Label
                key={font.name}
                className="min-h-10 cursor-pointer gap-2 rounded-md border px-2.5 hover:bg-accent has-data-checked:border-ring has-data-checked:bg-accent"
              >
                <RadioGroupItem value={font.name} aria-label={font.title} />
                <span
                  className="text-sm font-medium"
                  style={{
                    fontFamily: `var(${font.previewVariable}), sans-serif`,
                  }}
                >
                  {font.title}
                </span>
              </Label>
            ))}
          </RadioGroup>
        </div>
        <RadiusField />
      </PopoverContent>
    </Popover>
  )
}
