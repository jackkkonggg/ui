import React, { useEffect, useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Clipboard, StyleSheet, View } from "react-native"

import { DemoMenuItems } from "./demos/menu-items"
import fixtures from "./example-fixtures.json"
import { Glyph } from "./galleries/glyph"

const modes = ["Complete", "Insert", "Edit"] as const
type Mode = (typeof modes)[number]
const initial = {
  title: "",
  prompt: "",
  mode: "Complete" as Mode,
  temperature: 0.56,
  length: 256,
  topP: 0.9,
  model: fixtures.models[0].id,
  input: "",
  instructions: "",
  insertion: "",
}
type Preset = typeof initial
const presetsKey = "vega.catalog.playground.presets.v1"

function decode(value: unknown): Preset[] {
  if (!Array.isArray(value)) throw Error("Expected saved presets")
  return value.flatMap((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      typeof item.prompt !== "string" ||
      !modes.includes(item.mode) ||
      !Number.isFinite(item.temperature) ||
      !Number.isFinite(item.length)
    )
      return []
    return [
      {
        title: item.title,
        mode: item.mode,
        prompt: item.prompt,
        temperature: Math.min(1, Math.max(0, item.temperature)),
        length: Math.min(4000, Math.max(0, Math.round(item.length))),
        model: fixtures.models.some((m) => m.id === item.model)
          ? item.model
          : initial.model,
        topP: Number.isFinite(item.topP)
          ? Math.min(1, Math.max(0, item.topP))
          : initial.topP,
        input:
          typeof item.input === "string"
            ? item.input
            : item.mode === "Edit"
              ? item.prompt
              : "",
        instructions:
          typeof item.instructions === "string" ? item.instructions : "",
        insertion:
          typeof item.insertion === "string"
            ? item.insertion
            : item.mode === "Insert"
              ? item.prompt
              : "",
      },
    ]
  })
}
export function Playground() {
  const [values, edit] = useState(initial),
    [saved, setSaved] = useState<Preset[]>([]),
    [ready, setReady] = useState(false),
    [notice, tell] = useState(""),
    [selected, setSelected] = useState("")
  const writing = useRef(false),
    p = V.usePalette()
  useEffect(() => {
    let live = true
    AsyncStorage.getItem(presetsKey)
      .then((raw) => {
        const presets = decode(JSON.parse(raw ?? "[]"))
        if (live) {
          setSaved(presets)
          setReady(true)
        }
      })
      .catch(() => {
        if (live)
          tell("Couldn’t read saved presets. Reopen the playground to retry.")
      })
    return () => {
      live = false
    }
  }, [])
  function update(patch: Partial<Preset>) {
    edit((v) => ({ ...v, ...patch }))
    tell("")
  }
  async function persist(next: Preset[], selection: string, message: string) {
    if (!ready || writing.current) return false
    writing.current = true
    setReady(false)
    try {
      await AsyncStorage.setItem(presetsKey, JSON.stringify(next))
      setSaved(next)
      setSelected(selection)
      tell(message)
      return true
    } catch {
      tell("Couldn’t save your changes. Your draft is still available.")
      return false
    } finally {
      writing.current = false
      setReady(true)
    }
  }
  const options = [
    ...saved.map((v) => ({ value: "local/" + v.title, label: v.title })),
    ...fixtures.presets.map((v) => ({ value: v.id, label: v.name })),
  ]
  function load(id: string) {
    if (id.startsWith("local/")) {
      const found = saved.find((v) => v.title === id.slice(6))
      if (found) edit(found)
    } else {
      const name = fixtures.presets.find((preset) => preset.id === id)?.name
      if (name) edit({ ...initial, prompt: name, title: name })
    }
    setSelected(id)
    tell("")
  }
  const title = values.title.trim()
  const [wide, setWide] = useState(false)
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState<Preset[]>([])
  const snippet = JSON.stringify(
    {
      mode: values.mode.toLowerCase(),
      model: values.model,
      temperature: values.temperature,
      maxLength: values.length,
      topP: values.topP,
      prompt: values.prompt,
      input: values.input,
      instructions: values.instructions,
      insertion: values.insertion,
    },
    null,
    2
  )
  const editorStyle = {
    minHeight: wide ? 700 : 400,
    backgroundColor: p.muted,
    padding: 16,
  }
  const modeIcons = ["TextAlignLeft", "ArrowLineDown", "PencilSimple"]
  const muted = { color: p["muted-foreground"] }
  return (
    <View
      onLayout={(event) => setWide(event.nativeEvent.layout.width >= 620)}
      style={{
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <View style={[styles.toolbar, { borderBottomColor: p.border }]}>
        <View style={{ flexGrow: 1 }}>
          <V.Text type="heading" accessibilityRole="header" testID="page-title">
            Playground
          </V.Text>
        </View>
        <View style={{ width: wide ? 275 : 175, maxWidth: "100%" }}>
          <V.Select
            value={selected}
            onValueChange={load}
            testID="playground-presets"
          >
            <V.SelectTrigger aria-label="Presets">
              <V.SelectValue placeholder="Load a preset..." />
            </V.SelectTrigger>
            <V.SelectContent>
              {options.map((option) => (
                <V.SelectItem key={option.value} value={option.value}>
                  {option.label}
                </V.SelectItem>
              ))}
            </V.SelectContent>
          </V.Select>
        </View>
        <V.Dialog open={saving} onOpenChange={setSaving}>
          <V.DialogTrigger variant="secondary">Save</V.DialogTrigger>
          <V.DialogContent>
            <V.DialogHeader>
              <V.DialogTitle>Save preset</V.DialogTitle>
              <V.DialogDescription>
                Save this prompt and its settings on this device.
              </V.DialogDescription>
            </V.DialogHeader>
            <V.Field>
              <V.FieldLabel>Preset name</V.FieldLabel>
              <V.Input
                value={values.title}
                onValueChange={(title) => update({ title })}
              />
            </V.Field>
            {!!notice && (
              <V.Text accessibilityLiveRegion="polite" type="body-sm">
                {notice}
              </V.Text>
            )}
            <V.DialogFooter>
              <V.DialogClose>Cancel</V.DialogClose>
              <V.Button
                disabled={!ready || !title}
                onClick={async () => {
                  const ok = await persist(
                    [
                      { ...values, title },
                      ...saved.filter((v) => v.title !== title),
                    ],
                    "local/" + title,
                    "Preset saved."
                  )
                  if (ok) setSaving(false)
                }}
              >
                Save preset
              </V.Button>
            </V.DialogFooter>
          </V.DialogContent>
        </V.Dialog>
        <V.Dialog>
          <V.DialogTrigger variant="secondary">View code</V.DialogTrigger>
          <V.DialogContent>
            <V.DialogHeader>
              <V.DialogTitle>View code</V.DialogTitle>
            </V.DialogHeader>
            <V.Text selectable type="metadata">
              {snippet}
            </V.Text>
            <V.DialogFooter showCloseButton />
          </V.DialogContent>
        </V.Dialog>
        <V.Dialog>
          <V.DialogTrigger variant="secondary">Share</V.DialogTrigger>
          <V.DialogContent>
            <V.DialogHeader>
              <V.DialogTitle>Share preset</V.DialogTitle>
              <V.DialogDescription>
                Copy the current prompt and settings as JSON.
              </V.DialogDescription>
            </V.DialogHeader>
            <V.DialogFooter>
              <V.DialogClose>Cancel</V.DialogClose>
              <V.DialogClose
                variant="default"
                onClick={() => {
                  Clipboard.setString(snippet)
                  tell("Preset copied.")
                }}
              >
                Copy preset
              </V.DialogClose>
            </V.DialogFooter>
          </V.DialogContent>
        </V.Dialog>
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            aria-label="Preset actions"
            style={{ paddingHorizontal: 7 }}
          >
            <Glyph name="DotsThreeOutline" size={16} />
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent>
            <V.DropdownMenuItem
              key="delete"
              onSelect={() => {
                void persist(
                  saved.filter((v) => v.title !== selected.slice(6)),
                  "",
                  "Preset deleted."
                )
              }}
              disabled={!ready || !selected.startsWith("local/")}
            >
              Delete preset
            </V.DropdownMenuItem>
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      </View>
      <View
        style={{
          padding: wide ? 24 : 16,
          gap: 24,
          flexDirection: wide ? "row" : "column",
        }}
      >
        <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 16 }}>
          {values.mode === "Complete" ? (
            <V.Textarea
              aria-label="Prompt"
              placeholder="Write a tagline for an ice cream shop"
              value={values.prompt}
              onValueChange={(prompt) => update({ prompt })}
              style={editorStyle}
            />
          ) : (
            <View style={{ flexDirection: wide ? "row" : "column", gap: 16 }}>
              <View
                style={{ flex: wide ? 1 : undefined, gap: 16, minWidth: 0 }}
              >
                {values.mode === "Insert" ? (
                  <V.Textarea
                    aria-label="Insertion"
                    placeholder="Write your text with [insert] where the completion belongs"
                    value={values.insertion}
                    onValueChange={(insertion) => update({ insertion })}
                    style={editorStyle}
                  />
                ) : (
                  <>
                    <V.Textarea
                      aria-label="Input"
                      placeholder="We is going to the market."
                      value={values.input}
                      onValueChange={(input) => update({ input })}
                      style={{ ...editorStyle, minHeight: wide ? 560 : 210 }}
                    />
                    <V.Field>
                      <V.FieldLabel>Instructions</V.FieldLabel>
                      <V.Textarea
                        placeholder="Fix the grammar."
                        value={values.instructions}
                        onValueChange={(instructions) =>
                          update({ instructions })
                        }
                      />
                    </V.Field>
                  </>
                )}
              </View>
              <View
                style={{
                  backgroundColor: p.muted,
                  borderWidth: 1,
                  borderColor: p.border,
                  borderRadius: 6,
                  flex: wide ? 1 : undefined,
                  minHeight: wide ? 700 : 128,
                }}
              />
            </View>
          )}
          <View
            style={{
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <V.Button
              onClick={() => {
                setHistory((old) => [values, ...old])
                tell("Prompt added to local history.")
              }}
            >
              Submit
            </V.Button>
            <V.DropdownMenu>
              <V.DropdownMenuTrigger
                aria-label="Show history"
                style={{ paddingHorizontal: 8 }}
              >
                <Glyph name="ArrowClockwise" size={16} />
              </V.DropdownMenuTrigger>
              <V.DropdownMenuContent>
                <DemoMenuItems
                  items={
                    history.length
                      ? history.map((item, i) => ({
                          value: String(i),
                          label: (
                            item.prompt ||
                            item.insertion ||
                            item.input ||
                            item.mode
                          ).slice(0, 60),
                          onSelect: () => {
                            edit(item)
                            tell("Loaded from history.")
                          },
                        }))
                      : [
                          {
                            value: "empty",
                            label: "No submissions yet",
                            disabled: true,
                          },
                        ]
                  }
                />
              </V.DropdownMenuContent>
            </V.DropdownMenu>
          </View>
        </View>
        <View style={{ width: wide ? 200 : "100%", gap: 24 }}>
          <View style={{ gap: 8 }}>
            <V.Text type="label">Mode</V.Text>
            <V.Tabs
              value={values.mode}
              onValueChange={(mode) => {
                if (modes.includes(mode as Mode)) update({ mode: mode as Mode })
              }}
            >
              <V.TabsList aria-label="Mode" stretch>
                {modes.map((value, i) => (
                  <V.TabsTrigger key={value} value={value} aria-label={value}>
                    <Glyph name={modeIcons[i]} />
                  </V.TabsTrigger>
                ))}
              </V.TabsList>
            </V.Tabs>
          </View>
          <V.Field>
            <V.FieldLabel>Model</V.FieldLabel>
            <V.Select
              value={values.model}
              onValueChange={(model) => update({ model })}
            >
              <V.SelectTrigger>
                <V.SelectValue />
              </V.SelectTrigger>
              <V.SelectContent>
                {fixtures.models
                  .map((m) => ({
                    value: m.id,
                    label: m.name,
                  }))
                  .map((option) => (
                    <V.SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </V.SelectItem>
                  ))}
              </V.SelectContent>
            </V.Select>
          </V.Field>
          {(
            [
              { key: "temperature", label: "Temperature", max: 1, step: 0.01 },
              { key: "length", label: "Maximum length", max: 4000, step: 10 },
              { key: "topP", label: "Top P", max: 1, step: 0.01 },
            ] as const
          ).map(({ key, label, max, step }) => (
            <View key={key} style={{ gap: 4 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <V.Text type="label">{label}</V.Text>
                <V.Text type="caption" style={muted}>
                  {values[key]}
                </V.Text>
              </View>
              <V.Slider
                aria-label={label}
                value={values[key]}
                min={0}
                max={max}
                step={step}
                onValueChange={(n) => update({ [key]: n })}
              />
            </View>
          ))}
        </View>
      </View>
      {!!notice && (
        <V.Text
          accessibilityLiveRegion="polite"
          type="body-sm"
          style={[muted, { margin: 16 }]}
        >
          {notice}
        </V.Text>
      )}
    </View>
  )
}
const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
})
