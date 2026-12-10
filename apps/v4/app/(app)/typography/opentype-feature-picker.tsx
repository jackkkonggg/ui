"use client"

import { useId, type CSSProperties } from "react"
import { SlidersHorizontalIcon } from "@phosphor-icons/react/ssr"

import { letterforms, type Letterform } from "@/lib/vega-letterforms"
import {
  allRoles,
  changeFeature,
  parseExtra,
  shapingFeatures,
  textFeatures,
  type BinaryFeature,
  type Figures,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/styles/ui-sdk-vega/ui/tabs"

type Example<T extends string> = {
  value: T
  label: string
  tag?: string
  style?: CSSProperties
  isDefault?: boolean
  hint?: string
}

function FeatureExamples<T extends string>({
  title,
  description,
  tag,
  sample,
  lang,
  options,
  value,
  onChange,
}: {
  title: string
  description: string
  tag?: string
  sample: string
  lang?: string
  options: Example<T>[]
  value: T
  onChange: (next: T) => void
}) {
  const id = useId()
  return (
    <RadioGroup
      render={<fieldset />}
      className="flex min-w-0 flex-col gap-2"
      aria-labelledby={id}
      aria-describedby={id + "-description"}
      value={value}
      onValueChange={(next) => {
        const option = options.find((option) => option.value === next)
        if (option) onChange(option.value)
      }}
    >
      <legend className="mb-1 flex w-full items-baseline justify-between gap-2">
        <span id={id} className="text-sm font-semibold">
          {title}
        </span>
        {tag && <code className="text-xs text-muted-foreground">{tag}</code>}
      </legend>
      <p
        id={id + "-description"}
        className="text-sm leading-snug text-muted-foreground"
      >
        {description}
      </p>
      <div
        className={
          options.length > 2
            ? "mt-auto grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3"
            : "mt-auto grid grid-cols-2 gap-2 pt-1"
        }
      >
        {options.map((option) => {
          const optionId = id + option.value
          return (
            <Label
              key={option.value}
              htmlFor={optionId}
              className="min-w-0 cursor-pointer flex-col items-stretch gap-2 rounded-md border border-input p-2.5 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-data-checked:border-foreground/60 has-data-checked:bg-foreground/5"
            >
              <span
                aria-hidden="true"
                lang={lang}
                className="text-center text-2xl leading-relaxed font-normal tracking-normal whitespace-pre"
                style={{
                  fontFamily: letterforms.original.family,
                  ...option.style,
                }}
              >
                {sample}
              </span>
              <span className="flex items-center gap-1.5 text-xs">
                <RadioGroupItem
                  id={optionId}
                  value={option.value}
                  aria-label={option.label}
                  aria-describedby={
                    [
                      option.hint && optionId + "-hint",
                      option.isDefault && optionId + "-default",
                    ]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                />
                {option.label}
                {option.isDefault && (
                  <span
                    id={optionId + "-default"}
                    className="ml-auto font-normal text-muted-foreground"
                  >
                    Default
                  </span>
                )}
              </span>
              {option.hint && (
                <span
                  id={optionId + "-hint"}
                  className="text-xs leading-snug font-normal text-muted-foreground"
                >
                  {option.hint}
                </span>
              )}
              {option.tag && (
                <code className="text-xs font-normal text-muted-foreground">
                  {option.tag}
                </code>
              )}
            </Label>
          )
        })}
      </div>
    </RadioGroup>
  )
}

const letterExamples: Example<Letterform>[] = [
  { value: "original", label: "Original" },
  { value: "diagonal", label: "Diagonal y only" },
  {
    value: "ss01",
    label: "Stylistic set 1",
    tag: "ss01",
    hint: "Changes g as well as a, l and y.",
  },
  {
    value: "ss02",
    label: "Stylistic set 2",
    tag: "ss02",
    hint: "Pairs the diagonal y with alternate a and l shapes.",
  },
  {
    value: "salt",
    label: "Stylistic alternates",
    tag: "salt",
    hint: "Changes a, l and y while keeping the original g.",
  },
]
const alternateExamples = [
  { value: "0", index: 0, label: "Original" },
  { value: "1", index: 1, label: "Raised a" },
  { value: "2", index: 2, label: "Alternate 2" },
  { value: "3", index: 3, label: "Alternate 3" },
] as const

type PickerProps = {
  scope: string
  value: string
  letters: Letterform | "inherit"
  sharedLetters: Letterform
  figures: Figures | "inherit"
  inheritedFigures: Figures
  canReset: boolean
  onLetters: (value: Letterform | "inherit") => void
  onFigures: (value: Figures | "inherit") => void
  onChange: (extra: string) => void
  onReset: () => void
}

export function OpenTypeFeaturePicker({
  scope,
  value,
  letters,
  sharedLetters,
  figures,
  inheritedFigures,
  canReset,
  onLetters,
  onFigures,
  onChange,
  onReset,
}: PickerProps) {
  const shared = scope === allRoles
  const choices = parseExtra(value) ?? {}
  function binaryExample(feature: BinaryFeature) {
    const { tag, name, description, sample, defaultOn } = feature
    return (
      <FeatureExamples
        key={tag}
        title={name}
        description={description}
        tag={tag}
        sample={sample}
        lang={"lang" in feature ? feature.lang : undefined}
        value={(choices[tag] ?? defaultOn) ? "on" : "off"}
        onChange={(next) =>
          onChange(changeFeature(choices, tag, next === "on"))
        }
        options={(["off", "on"] as const).map((value) => ({
          value,
          label: value === "on" ? "On" : "Off",
          style: { fontFeatureSettings: `"${tag}" ${Number(value === "on")}` },
          isDefault: (value === "on") === defaultOn,
        }))}
      />
    )
  }

  const lettersForScope: Example<Letterform | "inherit">[] = letterExamples.map(
    (option) => ({
      ...option,
      style: { fontFamily: letterforms[option.value].family },
      isDefault: shared && option.value === "original",
    })
  )
  if (!shared)
    lettersForScope.unshift({
      value: "inherit",
      label: "Use shared",
      isDefault: true,
      style: { fontFamily: letterforms[sharedLetters].family },
    })
  const figureExamples: Example<Figures | "inherit">[] = [
    {
      value: "proportional",
      label: "Proportional",
      tag: "pnum",
      style: { fontVariantNumeric: "proportional-nums" },
    },
    {
      value: "tabular",
      label: "Tabular",
      tag: "tnum",
      style: { fontVariantNumeric: "tabular-nums" },
    },
  ]

  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="outline" className="w-full justify-start" />}
      >
        <SlidersHorizontalIcon aria-hidden="true" />
        Choose OpenType features
        <span className="ml-auto text-xs font-normal text-muted-foreground">
          16 features
        </span>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-clip p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 p-4 pr-14 sm:px-6 sm:pt-6 sm:pr-14">
          <DialogTitle className="text-xl">Onest features</DialogTitle>
          <DialogDescription>
            Explore all 16 features in Vega’s Onest font. Select an example to
            apply it to {shared ? "all Onest previews" : `the ${scope} preview`}
            .
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="text" className="min-h-0 gap-0">
          <TabsList
            aria-label="Feature categories"
            variant="line"
            className="mx-3 shrink-0 gap-0.5 sm:mx-6 sm:gap-1"
          >
            <TabsTrigger
              value="text"
              className="px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              Text
            </TabsTrigger>
            <TabsTrigger
              value="forms"
              className="px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              Letterforms &amp; digits
            </TabsTrigger>
            <TabsTrigger
              value="shaping"
              className="px-1.5 text-xs sm:px-2 sm:text-sm"
            >
              Shaping
            </TabsTrigger>
          </TabsList>
          <TabsContent
            value="text"
            className="min-h-0 overflow-y-auto overscroll-contain border-t p-4 sm:p-6"
          >
            <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2">
              {textFeatures.map(binaryExample)}
            </div>
          </TabsContent>
          <TabsContent
            value="forms"
            className="min-h-0 space-y-6 overflow-y-auto overscroll-contain border-t p-4 sm:p-6"
          >
            <FeatureExamples
              title="Letterforms"
              sample="gladly"
              description="Compare the shapes of g, a, l and y in the same word. Diagonal y only applies the second stylistic set to that letter alone."
              value={letters}
              options={lettersForScope}
              onChange={onLetters}
            />
            <FeatureExamples
              title="Figure spacing"
              sample={"11:11\n88:88"}
              description="Proportional digits follow their natural widths. Tabular digits take equal space, so the columns in a timer stay aligned."
              value={figures}
              options={[
                ...figureExamples,
                {
                  value: "inherit",
                  label: shared ? "Vega role defaults" : "Use shared",
                  hint: shared
                    ? "Each role uses its own digit widths."
                    : "Uses the shared figure spacing for this role.",
                  style: {
                    fontVariantNumeric:
                      inheritedFigures === "tabular"
                        ? "tabular-nums"
                        : "proportional-nums",
                  },
                },
              ]}
              onChange={onFigures}
            />
            <FeatureExamples
              title="Alternate glyphs"
              tag="aalt"
              sample="a"
              description="Onest draws three alternate versions of a. Choosing an index applies that alternate wherever a character has one."
              value={alternateExamples[choices.aalt ?? 0].value}
              onChange={(next) => {
                const option = alternateExamples.find(
                  ({ value }) => value === next
                )
                if (option)
                  onChange(changeFeature(choices, "aalt", option.index))
              }}
              options={alternateExamples.map((option) => ({
                ...option,
                isDefault: option.value === "0",
                style: { fontFeatureSettings: `"aalt" ${option.value}` },
              }))}
            />
          </TabsContent>
          <TabsContent
            value="shaping"
            className="min-h-0 overflow-y-auto overscroll-contain border-t p-4 sm:p-6"
          >
            <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2">
              {shapingFeatures.map(binaryExample)}
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter className="shrink-0 flex-row items-center justify-between border-t px-4 py-3 sm:justify-between sm:px-6">
          <Button
            variant="ghost"
            size="sm"
            disabled={!canReset}
            onClick={onReset}
          >
            {shared ? "Restore defaults" : "Use shared features"}
          </Button>
          <DialogClose render={<Button size="sm" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
