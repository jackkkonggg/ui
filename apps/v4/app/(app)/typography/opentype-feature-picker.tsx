"use client"

import { useId } from "react"
import { SlidersHorizontalIcon } from "@phosphor-icons/react/ssr"

import { letterforms } from "@/lib/vega-font-preference"
import {
  allRoles,
  changeFeature,
  onestFeatures,
  parseExtra,
} from "@/lib/vega-type-features"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/styles/ui-sdk-vega/ui/dialog"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import { RadioGroup, RadioGroupItem } from "@/styles/ui-sdk-vega/ui/radio-group"

export function OpenTypeFeaturePicker({
  scope,
  value,
  hasOverride,
  onChange,
}: {
  scope: string
  value: string
  hasOverride: boolean
  onChange: (extra: string | undefined) => void
}) {
  const id = useId()
  const shared = scope === allRoles
  const choices = parseExtra(value) ?? {}
  const enabledCount = onestFeatures.filter(
    ({ tag, defaultOn }) => choices[tag] ?? defaultOn
  ).length

  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="outline" className="w-full justify-start" />}
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        Choose OpenType features
        <span className="ml-auto text-xs font-normal text-muted-foreground">
          {enabledCount} on
        </span>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 border-b p-4 pr-14 sm:p-6 sm:pr-14">
          <DialogTitle className="text-xl">Onest features</DialogTitle>
          <DialogDescription>
            {shared
              ? "Select an example to apply it to all roles."
              : `Select an example to save a custom feature set for ${scope}.`}{" "}
            Each pair shows the same text with one feature off and on.
          </DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 gap-x-7 gap-y-6 overflow-y-auto overscroll-contain p-4 sm:grid-cols-2 sm:p-6">
          {onestFeatures.map(
            ({ tag, name, description, sample, defaultOn }) => {
              const groupId = id + tag
              return (
                <RadioGroup
                  key={tag}
                  render={<fieldset />}
                  className="flex min-w-0 flex-col gap-2"
                  aria-labelledby={groupId}
                  aria-describedby={groupId + "-description"}
                  value={(choices[tag] ?? defaultOn) ? "on" : "off"}
                  onValueChange={(next) => {
                    onChange(changeFeature(choices, tag, next === "on"))
                  }}
                >
                  <legend className="mb-1 flex w-full items-baseline justify-between gap-2">
                    <span id={groupId} className="text-sm font-semibold">
                      {name}
                    </span>
                    <code className="text-xs text-muted-foreground">{tag}</code>
                  </legend>
                  <p
                    id={groupId + "-description"}
                    className="text-sm leading-snug text-muted-foreground"
                  >
                    {description}
                  </p>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                    {(["off", "on"] as const).map((state) => {
                      const on = state === "on"
                      const optionId = groupId + state
                      return (
                        <Label
                          key={state}
                          htmlFor={optionId}
                          className="min-w-0 cursor-pointer flex-col items-stretch gap-3 rounded-md border border-input p-2.5 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-data-checked:border-foreground/60 has-data-checked:bg-foreground/5"
                        >
                          <span
                            aria-hidden="true"
                            className="text-center text-2xl leading-tight font-normal tracking-normal whitespace-nowrap"
                            style={{
                              fontFamily: letterforms.original.family,
                              fontFeatureSettings: `"${tag}" ${Number(on)}`,
                            }}
                          >
                            {sample}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs">
                            <RadioGroupItem
                              id={optionId}
                              value={state}
                              aria-label={on ? "On" : "Off"}
                              aria-describedby={
                                on === defaultOn
                                  ? optionId + "-default"
                                  : undefined
                              }
                            />
                            {on ? "On" : "Off"}
                            {on === defaultOn && (
                              <span
                                id={optionId + "-default"}
                                className="ml-auto font-normal text-muted-foreground"
                              >
                                Default
                              </span>
                            )}
                          </span>
                        </Label>
                      )
                    })}
                  </div>
                </RadioGroup>
              )
            }
          )}
        </div>
        <DialogFooter className="shrink-0 flex-row items-center justify-between border-t px-4 py-3 sm:justify-between sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasOverride}
            onClick={() => onChange(undefined)}
          >
            {shared ? "Restore font defaults" : "Use shared features"}
          </Button>
          <DialogClose render={<Button size="sm" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
