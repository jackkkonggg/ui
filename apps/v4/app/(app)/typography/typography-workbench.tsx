"use client"

import { useId, useRef, useState, useSyncExternalStore } from "react"
import { ArrowCounterClockwiseIcon, FlaskIcon } from "@phosphor-icons/react/ssr"

import { letterforms, type Letterform } from "@/lib/vega-letterforms"
import {
  allRoles,
  readRoleSettings,
  resolveFeatures,
  roleStorage,
  settingForScope,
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
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/styles/ui-sdk-vega/ui/select"

import { OpenTypeFeaturePicker } from "./opentype-feature-picker"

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
  "card-meta": "Mystery",
  numeral: "08",
  "numeral-lg": "12",
  eyebrow: "Episode groups",
  "eyebrow-sm": "See all",
  "label-caps": "Runtime",
  tag: "New season",
  metadata: "2h 46min",
  reading: "Stereo",
  stat: "81.2%",
}

const asOption = (value: string, label: string) => ({ value, label })
const roleOptions = [
  asOption(allRoles, "All Onest previews"),
  ...catalog.roles
    .filter((role) => role.family === "Onest")
    .map((role) => asOption(role.name, role.webName)),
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
          <SelectGroup>
            <SelectLabel>{label}</SelectLabel>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}

export function TypographyWorkbench() {
  const raw = useSyncExternalStore(
    roleStorage.subscribe,
    roleStorage.get,
    emptySnapshot
  )
  const settings = readRoleSettings(raw)
  const sharedLetters = settings[allRoles]?.letters ?? "original"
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
  const letters = isAll ? sharedLetters : (own?.letters ?? "inherit")
  const figures = own?.figures ?? "inherit"
  const roleFigures: Figures =
    selectedRole.figures === "tabular" ? "tabular" : "proportional"
  const inheritedFigures =
    (!isAll && settings[allRoles]?.figures) || roleFigures
  const canReset = Boolean(own)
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

  function changeLetters(next: Letterform | "inherit") {
    settingForScope(scope, {
      letters:
        next === "inherit" || (isAll && next === "original") ? undefined : next,
    })
  }

  function changeFigures(next: Figures | "inherit") {
    settingForScope(scope, { figures: next === "inherit" ? undefined : next })
  }

  function reset() {
    settingForScope(scope, {
      letters: undefined,
      figures: undefined,
      extra: undefined,
    })
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="roles-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="roles-heading" data-vega-type="section-title">
              Web type scale
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {catalog.roles.length} roles. Pixel equivalents use a 16px root.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-48 max-w-full">
              <Choice
                label="Preview size"
                value={size}
                options={sizeOptions}
                onChange={(v) => setSize(v as Size)}
              />
            </div>
            <span className="pb-2 text-xs text-muted-foreground">
              {boundary}
            </span>
          </div>
        </div>
        <div className="divide-y border-y">
          {catalog.roles.map((role) => {
            const roleSize = sizeFor(role, size)
            const mono = role.family === "IBM Plex Mono"
            const metrics = [
              ["Family", role.family],
              ["Weight", role.weight],
              [
                "Size",
                roleSize.endsWith("rem")
                  ? `${roleSize} (${Number((parseFloat(roleSize) * 16).toFixed(2))}px)`
                  : roleSize,
              ],
              ["Letter spacing", role.tracking],
              [
                "Line height",
                Number.isFinite(Number(role.cssLineHeight))
                  ? `${role.cssLineHeight}×`
                  : role.cssLineHeight,
              ],
              [
                "Case",
                role.textCase === "uppercase" ? "Uppercase" : "As written",
              ],
              [
                "Digits",
                role.figures === "tabular"
                  ? "Tabular"
                  : mono
                    ? "Monospaced"
                    : "Proportional",
              ],
            ]
            return (
              <article
                key={role.name}
                data-role={role.name}
                className="grid min-w-0 items-center gap-x-7 gap-y-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
              >
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-x-2">
                    <h3 className="text-sm font-semibold">{role.webName}</h3>
                    {role.webName !== role.name && (
                      <span className="text-xs text-muted-foreground">
                        Token {role.name}
                      </span>
                    )}
                    {!mono && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title={`Try ${role.webName} in the Onest playground`}
                        aria-label={`Preview ${role.webName} features`}
                        onClick={() => editRole(role.name)}
                      >
                        <FlaskIcon aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                  <p
                    data-role-sample=""
                    data-vega-type={role.name}
                    className="wrap-anywhere"
                    style={{ fontSize: roleSize }}
                  >
                    {samples[role.name] || role.webName}
                  </p>
                </div>
                <dl className="grid grid-cols-3 gap-x-3 gap-y-2.5 sm:grid-cols-4">
                  {metrics.map(([name, value]) => (
                    <div key={name} className="min-w-0">
                      <dt className="text-xs text-muted-foreground">{name}</dt>
                      <dd className="mt-0.5 text-sm tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            )
          })}
        </div>
      </section>
      <section
        className="grid scroll-mt-20 gap-4 lg:grid-cols-[minmax(0,1.48fr)_minmax(18rem,1fr)]"
        id="onest-playground"
        ref={editor}
        aria-label="Onest playground"
      >
        <Card className="flex min-w-0 flex-col justify-between gap-8 p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <h2 className="font-semibold">Onest playground</h2>
            <span className="text-muted-foreground">Onest variable font</span>
          </div>
          <div
            className="min-w-0 break-words"
            style={{
              fontFamily: letterforms[selected.letters].family,
              fontWeight: selectedRole.weight,
              letterSpacing: selectedRole.tracking,
              fontFeatureSettings: selected.extra || "normal",
              fontVariantNumeric:
                selected.figures === "tabular"
                  ? "tabular-nums"
                  : "proportional-nums",
            }}
          >
            <p
              data-specimen="letters"
              className="text-[clamp(3rem,1.5rem+6vw,6rem)] leading-[1.15]"
            >
              {sample || (isAll ? "Play it again" : samples[selectedRole.name])}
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
              disabled={!canReset}
            >
              <ArrowCounterClockwiseIcon aria-hidden="true" />
              Reset
            </Button>
          </div>
          <Choice
            label="Preview settings for"
            value={scope}
            options={roleOptions}
            onChange={setScope}
          />
          <Choice
            label="Letterforms"
            value={letters}
            options={isAll ? letterOptions : [inherit, ...letterOptions]}
            onChange={(v) => changeLetters(v as typeof letters)}
          />
          <Choice
            label="Figure spacing"
            value={figures}
            options={choices}
            onChange={(v) => changeFigures(v as typeof figures)}
          />
          <OpenTypeFeaturePicker
            scope={scope}
            value={selected.extra}
            letters={letters}
            sharedLetters={sharedLetters}
            figures={figures}
            inheritedFigures={inheritedFigures}
            canReset={canReset}
            onLetters={changeLetters}
            onFigures={changeFigures}
            onChange={(extra) => settingForScope(scope, { extra })}
            onReset={reset}
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Changes are saved in this browser for the Onest playground. The type
            scale above always shows Vega’s web role settings.
          </p>
        </Card>
      </section>
      <section
        aria-labelledby="platform-notes"
        className="max-w-prose space-y-2 text-sm text-muted-foreground"
      >
        <h2
          id="platform-notes"
          data-vega-type="heading"
          className="text-foreground"
        >
          Platform notes
        </h2>
        <p>
          Vega’s native Apple apps use the same role names with their own
          metrics. For example, a web page title uses Onest 700 and the native
          Apple title uses Onest 800.
        </p>
        <p>
          In Core Text, apply <code>ss02</code> to the lowercase y’s character
          range to preview just its alternate. Applying it to the entire string
          also changes a, l, and t.
        </p>
      </section>
    </div>
  )
}
