"use client"

import * as React from "react"

import {
  editProviderSetting,
  languages,
  readProviderSettings,
  type ProviderSettings,
} from "@/registry/bases/ui-sdk/blocks/settings-01/provider-settings"
import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/bases/ui-sdk/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/ui-sdk/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/registry/bases/ui-sdk/ui/field"
import { Input } from "@/registry/bases/ui-sdk/ui/input"
import { Reveal } from "@/registry/bases/ui-sdk/ui/reveal"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/ui-sdk/ui/select"
import { Skeleton } from "@/registry/bases/ui-sdk/ui/skeleton"

export function ProviderSettingsForm({
  value,
  ready = true,
  onSave,
}: {
  value: ProviderSettings
  ready?: boolean
  onSave: (settings: ProviderSettings) => boolean
}) {
  const id = React.useId()
  const save = React.useRef<HTMLButtonElement>(null)
  const cancel = React.useRef<HTMLButtonElement>(null)
  const [edits, setEdits] = React.useState<Partial<ProviderSettings>>({})
  const [confirming, setConfirming] = React.useState(false)
  const [notice, setNotice] = React.useState("")
  const draft = { ...value, ...edits }
  const next = readProviderSettings(draft)
  const language = languages.find((option) => option.value === draft.language)

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>
          <h2>Provider settings</h2>
        </CardTitle>
        <CardDescription>
          Choose a provider name and playback language.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Dialog open={confirming} onOpenChange={setConfirming}>
          <form
            aria-label="Provider settings"
            onSubmit={(event) => {
              event.preventDefault()
              if (ready && next) setConfirming(true)
            }}
          >
            <FieldGroup>
              <Field data-invalid={!next || undefined}>
                <FieldLabel htmlFor={id + "-provider"}>
                  Provider name
                </FieldLabel>
                <Reveal
                  ready={ready}
                  fallback={<Skeleton className="h-9.5 w-full" />}
                >
                  <Input
                    id={id + "-provider"}
                    name="providerName"
                    required
                    value={draft.providerName}
                    aria-invalid={!next || undefined}
                    aria-describedby={!next ? id + "-error" : undefined}
                    onChange={(event) => {
                      const name = event.currentTarget.value
                      setEdits((previous) =>
                        editProviderSetting(
                          value,
                          previous,
                          "providerName",
                          name
                        )
                      )
                      setNotice("")
                    }}
                  />
                </Reveal>
                {!next && (
                  <FieldError id={id + "-error"}>
                    Enter a provider name.
                  </FieldError>
                )}
              </Field>
              <Field>
                <FieldLabel
                  id={id + "-language-label"}
                  htmlFor={id + "-language"}
                >
                  Playback language
                </FieldLabel>
                <Reveal
                  ready={ready}
                  fallback={<Skeleton className="h-9.5 w-full" />}
                >
                  <Select
                    name="language"
                    items={languages}
                    value={draft.language}
                    onValueChange={(language) => {
                      if (!language) return
                      setEdits((previous) =>
                        editProviderSetting(
                          value,
                          previous,
                          "language",
                          language
                        )
                      )
                      setNotice("")
                    }}
                  >
                    <SelectTrigger
                      id={id + "-language"}
                      aria-labelledby={id + "-language-label"}
                      className="w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      {languages.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Reveal>
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <Button ref={save} type="submit" disabled={!ready || !next}>
                  Save changes
                </Button>
                <p role="status" className="text-sm text-muted-foreground">
                  {notice}
                </p>
              </div>
            </FieldGroup>
          </form>
          <DialogContent
            showCloseButton={false}
            initialFocus={() => cancel.current}
            finalFocus={() => save.current}
          >
            <DialogHeader>
              <DialogTitle>Save provider settings?</DialogTitle>
              <DialogDescription className="break-words">
                Use {next?.providerName} as the provider name and{" "}
                {language?.label} as the playback language.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button ref={cancel} variant="outline" />}>
                Cancel
              </DialogClose>
              <Button
                onClick={() => {
                  if (!next) return
                  if (onSave(next)) {
                    setEdits({})
                    setNotice("Settings saved.")
                  } else {
                    setNotice(
                      "Couldn't save settings. Your edits are still here."
                    )
                  }
                  setConfirming(false)
                }}
              >
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
