"use client"

import * as React from "react"
import {
  ArrowLineDownIcon,
  PencilLineIcon,
  ArrowCounterClockwiseIcon as RotateCcw,
  TextAlignLeftIcon,
} from "@phosphor-icons/react/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/styles/ui-sdk-vega/ui/hover-card"
import { Label } from "@/styles/ui-sdk-vega/ui/label"
import { Separator } from "@/styles/ui-sdk-vega/ui/separator"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/styles/ui-sdk-vega/ui/tabs"
import { Textarea } from "@/styles/ui-sdk-vega/ui/textarea"
import { toast } from "@/styles/ui-sdk-vega/ui/toast"

import { CodeViewer } from "./components/code-viewer"
import { MaxLengthSelector } from "./components/maxlength-selector"
import { ModelSelector } from "./components/model-selector"
import { PresetActions } from "./components/preset-actions"
import { PresetSave } from "./components/preset-save"
import { PresetSelector } from "./components/preset-selector"
import { PresetShare } from "./components/preset-share"
import { TemperatureSelector } from "./components/temperature-selector"
import { TopPSelector } from "./components/top-p-selector"
import { models, types } from "./data/models"
import {
  deletePreset,
  initialSettings,
  readSavedPresets,
  readSharedSettings,
  savePreset,
  type SavedPreset,
} from "./data/playground-settings"
import { presets, type Preset } from "./data/presets"

export function Playground() {
  const [settings, setSettings] = React.useState(initialSettings)
  const [savedPresets, setSavedPresets] = React.useState<SavedPreset[]>([])
  const [selected, setSelected] = React.useState<Preset>()
  React.useEffect(() => {
    function refresh() {
      setSavedPresets(readSavedPresets())
    }
    function loadLink() {
      const shared = readSharedSettings(window.location.hash)
      if (shared) {
        setSettings(shared)
        setSelected(undefined)
      }
    }
    refresh()
    loadLink()
    window.addEventListener("storage", refresh)
    window.addEventListener("hashchange", loadLink)
    return () => {
      window.removeEventListener("storage", refresh)
      window.removeEventListener("hashchange", loadLink)
    }
  }, [])

  function update(values: Partial<typeof settings>) {
    setSettings((previous) => ({ ...previous, ...values }))
  }
  function save(name: string, description: string) {
    try {
      const preset = {
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        name,
        description,
        settings,
      }
      savePreset(preset)
      setSavedPresets(readSavedPresets())
      setSelected(preset)
      return true
    } catch {
      toast.error("Could not save this preset in this browser.")
      return false
    }
  }
  function remove() {
    try {
      if (!selected) return false
      deletePreset(selected.id)
      setSavedPresets(readSavedPresets())
      setSelected(undefined)
      return true
    } catch {
      toast.error("Could not delete this preset.")
      return false
    }
  }
  function load(preset: Preset) {
    setSelected(preset)
    setSettings(
      savedPresets.find((p) => p.id === preset.id)?.settings ?? {
        ...initialSettings,
        prompt: preset.name,
      }
    )
  }
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="container flex flex-col items-start justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-0 md:h-16">
        <h2 className="pl-0.5 text-lg font-semibold">Playground</h2>
        <div className="ml-auto flex w-full flex-wrap gap-2 sm:justify-end">
          <PresetSelector
            presets={[...savedPresets, ...presets]}
            selectedPreset={selected}
            onSelectPreset={load}
          />
          <PresetSave onSave={save} />
          <div className="flex gap-2">
            <CodeViewer />
            <PresetShare settings={settings} />
          </div>
          <PresetActions
            canDelete={savedPresets.some((p) => p.id === selected?.id)}
            onDelete={remove}
          />
        </div>
      </div>
      <Separator />
      <Tabs
        value={settings.mode}
        onValueChange={(mode) => {
          if (mode === "complete" || mode === "insert" || mode === "edit")
            update({ mode })
        }}
        className="flex flex-1 flex-col"
      >
        <div className="container flex flex-1 flex-col py-6">
          <div className="grid flex-1 items-stretch gap-6 md:grid-cols-[1fr_200px]">
            <div className="flex min-w-0 flex-col gap-6 md:order-2">
              <div className="grid gap-3">
                <HoverCard delay={200}>
                  <HoverCardTrigger
                    render={
                      <span className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70" />
                    }
                  >
                    Mode
                  </HoverCardTrigger>
                  <HoverCardContent className="w-[320px] text-sm" side="left">
                    Choose the interface that best suits your task. You can
                    provide: a simple prompt to complete, starting and ending
                    text to insert a completion within, or some text with
                    instructions to edit it.
                  </HoverCardContent>
                </HoverCard>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="complete">
                    <span className="sr-only">Complete</span>
                    <TextAlignLeftIcon aria-hidden="true" />
                  </TabsTrigger>
                  <TabsTrigger value="insert">
                    <span className="sr-only">Insert</span>
                    <ArrowLineDownIcon aria-hidden="true" />
                  </TabsTrigger>
                  <TabsTrigger value="edit">
                    <span className="sr-only">Edit</span>
                    <PencilLineIcon aria-hidden="true" />
                  </TabsTrigger>
                </TabsList>
              </div>
              <ModelSelector
                types={types}
                models={models}
                selectedModel={
                  models.find((m) => m.id === settings.model) ?? models[0]
                }
                onSelectModel={(m) => update({ model: m.id })}
              />
              <TemperatureSelector
                value={settings.temperature}
                onChange={(temperature) => update({ temperature })}
              />
              <MaxLengthSelector
                value={settings.maxLength}
                onChange={(maxLength) => update({ maxLength })}
              />
              <TopPSelector
                value={settings.topP}
                onChange={(topP) => update({ topP })}
              />
            </div>
            <div className="flex flex-1 flex-col *:data-[slot=tab-content]:flex-1 md:order-1">
              <TabsContent value="complete" className="mt-0 border-0 p-0">
                <div className="flex h-full flex-col gap-4">
                  <Textarea
                    value={settings.prompt}
                    onChange={(event) => update({ prompt: event.target.value })}
                    placeholder="Write a tagline for an ice cream shop"
                    className="min-h-[400px] flex-1 p-4 md:min-h-[700px] lg:min-h-[700px]"
                  />
                  <div className="flex items-center gap-2">
                    <Button>Submit</Button>
                    <Button variant="secondary">
                      <span className="sr-only">Show history</span>
                      <RotateCcw />
                    </Button>
                  </div>
                </div>
              </TabsContent>
              <TabsContent
                value="insert"
                className="mt-0 flex flex-col gap-4 border-0 p-0"
              >
                <div className="grid h-full grid-rows-2 gap-6 lg:grid-cols-2 lg:grid-rows-1">
                  <Textarea
                    value={settings.insertion}
                    onChange={(event) =>
                      update({ insertion: event.target.value })
                    }
                    placeholder="We're writing to [inset]. Congrats from OpenAI!"
                    className="h-full min-h-[300px] p-4 lg:min-h-[700px] xl:min-h-[700px]"
                  />
                  <div className="rounded-md border bg-muted"></div>
                </div>
                <div className="flex items-center gap-2">
                  <Button>Submit</Button>
                  <Button variant="secondary">
                    <span className="sr-only">Show history</span>
                    <RotateCcw />
                  </Button>
                </div>
              </TabsContent>
              <TabsContent
                value="edit"
                className="mt-0 flex flex-col gap-4 border-0 p-0"
              >
                <div className="grid h-full gap-6 lg:grid-cols-2">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-1 flex-col gap-2">
                      <Label htmlFor="input" className="sr-only">
                        Input
                      </Label>
                      <Textarea
                        value={settings.input}
                        onChange={(event) =>
                          update({ input: event.target.value })
                        }
                        id="input"
                        placeholder="We is going to the market."
                        className="flex-1 p-4 lg:min-h-[580px]"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="instructions">Instructions</Label>
                      <Textarea
                        value={settings.instructions}
                        onChange={(event) =>
                          update({ instructions: event.target.value })
                        }
                        id="instructions"
                        placeholder="Fix the grammar."
                      />
                    </div>
                  </div>
                  <div className="min-h-[400px] rounded-md border bg-muted lg:min-h-[700px]" />
                </div>
                <div className="flex items-center gap-2">
                  <Button>Submit</Button>
                  <Button variant="secondary">
                    <span className="sr-only">Show history</span>
                    <RotateCcw />
                  </Button>
                </div>
              </TabsContent>
            </div>
          </div>
        </div>
      </Tabs>
    </div>
  )
}
