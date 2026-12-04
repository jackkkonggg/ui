"use client"

import { useId, useLayoutEffect, useRef } from "react"
import { createLocalStorage } from "@ui-sdk/core"

import { Input } from "@/styles/ui-sdk-vega/ui/input"
import { Label } from "@/styles/ui-sdk-vega/ui/label"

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

export function VegaRadiusSync() {
  useLayoutEffect(() => {
    applyRadius(radiusPreference.get())
    return radiusPreference.subscribe(applyRadius)
  }, [])
  return null
}

export function VegaRadiusControl() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    function sync() {
      if (input.current && input.current !== document.activeElement) {
        input.current.value = readRadius()
      }
    }
    applyRadius(radiusPreference.get())
    sync()
    return radiusPreference.subscribe((value) => {
      applyRadius(value)
      sync()
    })
  }, [])

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        Radius<span className="sr-only"> in pixels</span>
      </Label>
      <Input
        ref={input}
        id={id}
        type="number"
        min={0}
        step="any"
        className="h-8 w-12 px-1.5 text-sm tabular-nums"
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
      <span aria-hidden="true" className="text-xs text-muted-foreground">
        px
      </span>
    </div>
  )
}
