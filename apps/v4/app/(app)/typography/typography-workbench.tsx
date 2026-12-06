"use client"

import { useId, useRef, useState, useSyncExternalStore } from "react"
import {
  ArrowCounterClockwiseIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react/ssr"
import { usePreference } from "@ui-sdk/react/preferences"

import {
  fontPreference,
  letterforms,
  letterPreference,
  type Letterform,
} from "@/lib/vega-font-preference"
import {
  allRoles,
  extraTags,
  readRoleSettings,
  resolveFeatures,
  roleStorage,
  settingForScope,
  validExtra,
  type Figures,
  type Role,
} from "@/lib/vega-type-features"
import catalog from "@/lib/vega-typography.json"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Card } from "@/styles/ui-sdk-vega/ui/card"
import { Input } from "@/styles/ui-sdk-vega/ui/input"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/styles/ui-sdk-vega/ui/select"

const samples: Record<string, string> = {
  display: "Beyond the ordinary",
  "page-title": "Your library",
  "section-title": "Continue watching",
  "panel-title": "Up next for you",
  heading: "Recently played",
  "body-lg": "There’s always another story to discover.",
  body: "Your saved episodes are ready to watch offline.",
  "body-strong": "Ready to play",
  "body-sm": "Available on this device for 7 days.",
  label: "Play episode",
  "label-strong": "Save to library",
  caption: "Last synced yesterday",
  "card-title": "The night sky",
  "card-meta": "Mystery · 2026 · 52 min",
  numeral: "41.2 MB/s",
  "numeral-lg": "88:18",
  eyebrow: "From your library",
  "eyebrow-sm": "Now playing",
  "label-caps": "Play next",
  tag: "Mystery",
  metadata: "S02 · E08 · 48 min",
  stat: "81.2%",
}

const asOption = (value: string, label: string) => ({ value, label })
const roleOptions = [
  asOption(allRoles, "All roles"),
  ...catalog.roles.map(({ name }) => asOption(name, name)),
]
const letterOptions = Object.entries(letterforms).map(([key, { label }]) =>
  asOption(key, label)
)
const inherit = asOption("inherit", "Use shared setting")
const sizes = ["compact", "medium", "large"] as const
type Size = (typeof sizes)[number]
const sizeOptions = sizes.map((size) =>
  asOption(size, size[0].toUpperCase() + size.slice(1))
)
const emptySnapshot = () => null

function sizeFor(role: Role, size: Size) {
  if (size === "large" && role.largeSize) return role.largeSize
  return size !== "compact" && role.mediumSize ? role.mediumSize : role.size
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={options}
        value={value}
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next)
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function ExtraFeatures({
  value,
  onSave,
}: {
  value: string
  onSave: (value: string) => void
}) {
  const id = useId()
  const [draft, setDraft] = useState(value)
  const valid = validExtra(draft)
  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-medium">
        More OpenType features
      </summary>
      <form
        className="mt-3 space-y-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (valid) onSave(draft.trim())
        }}
      >
        <Label htmlFor={id}>Feature tags</Label>
        <Input
          id={id}
          value={draft}
          placeholder={'"kern" 0, "case" 1'}
          onChange={(e) => setDraft(e.currentTarget.value)}
          aria-invalid={!valid}
          aria-describedby={id + "-help"}
        />
        <p
          id={id + "-help"}
          className="text-xs leading-relaxed text-muted-foreground"
        >
          {valid
            ? "Enter a quoted tag followed by 1 (on) or 0 (off). Available tags"
            : "Use a supported tag and a value of 0 or 1, for example “kern” with straight quotes."}{" "}
          · {extraTags.join(", ")}
        </p>
        <Button
          size="sm"
          variant="outline"
          disabled={!valid || draft.trim() === value}
          type="submit"
        >
          Apply tags
        </Button>
      </form>
    </details>
  )
}

export function TypographyWorkbench() {
  const raw = useSyncExternalStore(
    roleStorage.subscribe,
    roleStorage.get,
    emptySnapshot
  )
  const settings = readRoleSettings(raw)
  const { value: sharedLetters } = usePreference(letterPreference)
  const { value: siteFont } = usePreference(fontPreference)
  const [scope, setScope] = useState(allRoles)
  const [size, setSize] = useState<Size>("compact")
  const [sample, setSample] = useState("")
  const editor = useRef<HTMLElement>(null)
  const scopeHeading = useRef<HTMLHeadingElement>(null)
  const own = settings[scope]
  const isAll = scope === allRoles
  const selectedRole =
    catalog.roles.find((role) => role.name === scope) ?? catalog.roles[0]
  const selected = resolveFeatures(
    selectedRole,
    sharedLetters,
    isAll ? { all: own } : settings
  )
  const selectedExtra = own?.extra ?? settings[allRoles]?.extra ?? ""
  const choices = [
    isAll ? asOption("inherit", "Vega role defaults") : inherit,
    asOption("proportional", "Proportional"),
    asOption("tabular", "Tabular"),
  ]
  const boundary =
    size === "large"
      ? catalog.breakpoints.large + " and up"
      : size === "medium"
        ? catalog.breakpoints.medium + " to <" + catalog.breakpoints.large
        : "Below " + catalog.breakpoints.medium

  function editRole(name: string) {
    setScope(name)
    scopeHeading.current?.focus({ preventScroll: true })
    editor.current?.scrollIntoView({ block: "start" })
  }

  function reset() {
    if (isAll) letterPreference.set("original")
    settingForScope(scope, {
      letters: undefined,
      figures: undefined,
      extra: undefined,
    })
  }

  return (
    <div className="space-y-10">
      <section
        className="grid scroll-mt-20 gap-4 lg:grid-cols-[minmax(0,1.48fr)_minmax(18rem,1fr)]"
        ref={editor}
        aria-label="Typography editor"
      >
        <Card className="flex min-w-0 flex-col justify-between gap-8 p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <h2 className="font-semibold">Type specimen</h2>
            <span className="text-muted-foreground">Onest · Variable</span>
          </div>
          <div
            className="min-w-0 break-words"
            style={{
              fontFamily: letterforms[selected.letters].family,
              fontFeatureSettings: selected.extra || "normal",
              fontVariantNumeric:
                selected.figures === "tabular"
                  ? "tabular-nums"
                  : "proportional-nums",
            }}
          >
            <p
              data-specimen="letters"
              className="text-[clamp(3rem,7vw,6rem)] leading-[1.15] font-medium tracking-tight"
            >
              {sample || "Play it again"}
            </p>
            <p
              data-specimen="digits"
              className="mt-2 text-[clamp(1.5rem,3vw,2.25rem)] leading-tight text-muted-foreground"
            >
              0123456789
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="specimen-text">Try your own text</Label>
            <Input
              id="specimen-text"
              placeholder="Play it again"
              value={sample}
              onChange={(e) => setSample(e.currentTarget.value)}
            />
          </div>
        </Card>
        <Card className="min-w-0 gap-5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2
              ref={scopeHeading}
              tabIndex={-1}
              className="text-lg font-semibold tracking-tight"
            >
              Font features
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={reset}
              disabled={!own && (!isAll || sharedLetters === "original")}
            >
              <ArrowCounterClockwiseIcon aria-hidden="true" />
              Reset
            </Button>
          </div>
          <Choice
            label="Apply to"
            value={scope}
            options={roleOptions}
            onChange={setScope}
          />
          <Choice
            label="Letterforms"
            value={isAll ? sharedLetters : (own?.letters ?? "inherit")}
            options={isAll ? letterOptions : [inherit, ...letterOptions]}
            onChange={(v) => {
              if (isAll) letterPreference.set(v as Letterform)
              else
                settingForScope(scope, {
                  letters: v === "inherit" ? undefined : (v as Letterform),
                })
            }}
          />
          <Choice
            label="Figure spacing"
            value={own?.figures ?? "inherit"}
            options={choices}
            onChange={(v) =>
              settingForScope(scope, {
                figures: v === "inherit" ? undefined : (v as Figures),
              })
            }
          />
          <ExtraFeatures
            key={scope + "-" + selectedExtra}
            value={selectedExtra}
            onSave={(v) =>
              settingForScope(scope, { extra: isAll ? v || undefined : v })
            }
          />
          {!isAll && own?.extra !== undefined && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => settingForScope(scope, { extra: undefined })}
            >
              Use shared feature tags
            </Button>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            Saved in this browser. Shared letterforms also apply wherever the
            docs use Onest. Figure spacing and other features apply to the
            specimens.
          </p>
          {siteFont !== "onest" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fontPreference.set("onest")}
            >
              Use Onest for the docs
            </Button>
          )}
        </Card>
      </section>

      <section aria-labelledby="roles-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="roles-heading"
              className="text-2xl font-semibold tracking-tight"
            >
              Type scale
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {catalog.roles.length} roles from Vega’s shared typography tokens.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <Choice
              label="Preview size"
              value={size}
              options={sizeOptions}
              onChange={(v) => setSize(v as Size)}
            />
            <span className="pb-2 text-xs text-muted-foreground">
              {boundary}
            </span>
          </div>
        </div>
        <div className="divide-y border-y">
          {catalog.roles.map((role) => {
            const features = resolveFeatures(role, sharedLetters, settings)
            const roleSize = sizeFor(role, size)
            return (
              <article
                key={role.name}
                data-role={role.name}
                className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-5 sm:grid-cols-[minmax(10rem,0.65fr)_minmax(0,1.5fr)_auto]"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{role.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {role.family} · {role.weight} · {roleSize}
                  </p>
                </div>
                <div className="col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <p
                    data-role-sample=""
                    className="wrap-anywhere"
                    style={{
                      fontFamily: letterforms[features.letters].family,
                      fontSize: roleSize,
                      fontWeight: role.weight,
                      lineHeight: role.lineHeight,
                      letterSpacing: role.tracking,
                      textTransform:
                        role.textCase === "uppercase" ? "uppercase" : "none",
                      fontFeatureSettings: features.extra || "normal",
                      fontVariantNumeric:
                        features.figures === "tabular"
                          ? "tabular-nums"
                          : "proportional-nums",
                    }}
                  >
                    {sample || samples[role.name] || role.name}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Line {Number(role.lineHeight.toFixed(3))} · Tracking{" "}
                    {role.tracking} · {features.figures} figures
                    {role.textCase === "uppercase" && " · Uppercase"}
                  </p>
                </div>
                <Button
                  variant={scope === role.name ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label={"Edit " + role.name + " features"}
                  onClick={() => editRole(role.name)}
                  className="col-start-2 row-start-1 sm:col-start-3"
                >
                  <PencilSimpleIcon aria-hidden="true" />
                </Button>
              </article>
            )
          })}
        </div>
      </section>
      <section className="max-w-prose space-y-2 text-sm leading-relaxed text-muted-foreground">
        <h2 className="text-lg font-semibold text-foreground">
          Platform notes
        </h2>
        <p>
          Vega uses the same Onest roles on web, iOS, and macOS. Core Text
          accepts the same OpenType tags on Apple platforms. For the diagonal y
          alone, apply ss02 to the lowercase y ranges in attributed text.
          Enabling ss02 across a string also changes a, l, and t.
        </p>
        <p>
          Plain-text player subtitles use Netflix Sans Medium. ASS and SSA
          subtitles can retain their authored styling.
        </p>
      </section>
    </div>
  )
}
