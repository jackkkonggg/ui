import React from "react"
import { Text, useControlRadii, usePalette } from "@jackkkonggg/vega-native"
import { useWindowDimensions, View } from "react-native"

import { Anchor } from "../article-index"
import { previewLayout } from "../article-layout"
import { exampleFiles } from "../article-source"
import type { Page } from "../catalog-model"
import { ExampleNavigation } from "../example-navigation"
import { DeferredExample } from "../example-viewport"
import type { ExampleSection } from "../reference-model"
import { SourcePanel } from "../source-panel"
import { accessoryExamples } from "./accessory-examples"
import { actionExamples } from "./action-examples"
import { ChartTutorial, isChartTutorial } from "./chart-tutorial"
import { codeExamples } from "./code-examples"
import { controlExamples } from "./control-examples"
import { dateExamples } from "./date-examples"
import { displayExamples } from "./display-examples"
import { fieldExamples } from "./field-examples"
import { galleryExamples } from "./gallery-registry"
import { groupExamples } from "./group-examples"
import { overlayExamples } from "./overlay-examples"
import { searchExamples } from "./search-examples"
import { threadExamples } from "./thread-examples"
import { traceExamples } from "./trace-examples"

const registry: Record<string, React.ComponentType> = {
  ...overlayExamples,
  ...codeExamples,
  ...galleryExamples,
  ...dateExamples,
  ...accessoryExamples,
  ...searchExamples,
  ...threadExamples,
  ...traceExamples,
  ...groupExamples,
  ...actionExamples,
  ...displayExamples,
  ...fieldExamples,
  ...controlExamples,
}
function NativeExample({ name }: { name: string }) {
  const Example = registry[name]
  return Example ? <Example /> : null
}
const nativeProse: Record<string, string> = {
  "carousel-plugin":
    "HeroControls shares the current slide and autoplay preference with the carousel. Set running to false while the artwork is hidden or busy. With Reduce Motion on, playback starts paused.",
  "carousel-spacing": "Set the `gap` prop to adjust the space between slides.",
  "button-with-icon": "Pass an icon at the start or end of a button label.",
  "button-rounded": "A large border radius rounds the ends of the button.",
  "button-spinner":
    "Use a spinner with a disabled button to show a loading state.",
  "badge-variants": "Choose a badge tone for its emphasis.",
  "badge-icon": "Add an icon at either end of the badge.",
  "badge-spinner":
    "A spinner can accompany a badge label while work is in progress.",
  "badge-colors":
    "Set the badge background and text colors together to preserve contrast.",
  "alert-destructive":
    "Use the destructive appearance for an error that needs attention.",
  "alert-action": "Pass a button to the alert’s action.",
  "alert-colors": "Customize the alert’s background, border and text color.",
  "avatar-badge": "Place a status badge at the bottom right of an avatar.",
  "avatar-badge-icon": "Use an icon in the status badge.",
  "avatar-group": "Overlap avatars in a row.",
  "avatar-group-count": "Show a count for the remaining people.",
  "avatar-group-count-icon": "Use a plus icon for more people.",
  "switch-choice-card": "The entire card toggles the switch.",
  "radio-group-choice-card": "Select a plan by pressing anywhere on its card.",
}
function Description({ text }: { text: string }) {
  const p = usePalette()
  return (
    <Text style={{ fontSize: 15, lineHeight: 25 }}>
      {text.split(/(\u0060[^\u0060]+\u0060)/g).map((part, i) =>
        part.startsWith("\u0060") ? (
          <Text
            key={i}
            type="metadata"
            style={{ fontSize: 13, backgroundColor: p.muted }}
          >
            {part.slice(1, -1)}
          </Text>
        ) : (
          part
        )
      )}
    </Text>
  )
}
export function NativeExamples({
  rows,
  slug,
  open,
}: {
  rows: ExampleSection[]
  slug: string
  open?: (page: Page) => void
}) {
  const radii = useControlRadii()
  const p = usePalette(),
    { width } = useWindowDimensions()
  return (
    <ExampleNavigation.Provider value={open}>
      <View style={{ gap: 48 }}>
        {rows.map((row) => {
          const prose =
            nativeProse[row.name] ??
            (row.prose.includes("data-") ||
            row.prose.includes("aria-") ||
            row.prose.includes("className") ||
            row.prose.includes("<") ||
            row.prose.includes("FieldLabel")
              ? ""
              : row.prose)
          const tutorial =
            slug === "chart" && isChartTutorial(row.name) ? row.name : null
          const preview = (
            <View
              style={{
                borderWidth: 1,
                borderColor: p.border,
                borderRadius: radii.lg,
                overflow: "hidden",
              }}
            >
              <DeferredExample
                testID={"example-" + row.name}
                style={[
                  previewLayout(row, width),
                  tutorial !== null && { height: 320, paddingVertical: 0 },
                  { alignItems: "center" },
                ]}
              >
                <NativeExample name={row.name} />
              </DeferredExample>
              {!row.hideCode && (
                <SourcePanel name={row.name} files={exampleFiles(row.name)} />
              )}
            </View>
          )
          return (
            <View key={row.id} style={{ gap: 16 }}>
              <Anchor name={row.id}>
                <Text
                  testID={"heading-" + row.id}
                  accessibilityRole="header"
                  type="heading"
                  style={{ fontSize: 19, lineHeight: 26, fontWeight: "600" }}
                >
                  {row.title}
                </Text>
              </Anchor>
              {!!prose && <Description text={prose} />}
              {tutorial ? (
                <ChartTutorial
                  name={tutorial}
                  wide={width >= 768}
                  preview={preview}
                />
              ) : (
                preview
              )}
            </View>
          )
        })}
      </View>
    </ExampleNavigation.Provider>
  )
}
