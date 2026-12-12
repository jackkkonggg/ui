import React from "react"
import { NavigationMenu, usePalette } from "@jackkkonggg/vega-native"
import { useWindowDimensions } from "react-native"

import { indexOf, library, type Page } from "../catalog-model"
import { Glyph } from "../galleries/glyph"

type Entry = {
  label: string
  detail?: string
  icon?: string
  destination?: Page
}
type Group = { label: string; width: number; entries: Entry[] }
const starting = indexOf("Foundations")
const groups: Group[] = [
  {
    label: "Getting started",
    width: 402,
    entries: [
      {
        label: "Introduction",
        detail: "Re-usable components built with Tailwind CSS.",
        destination: starting,
      },
      {
        label: "Installation",
        detail: "How to install dependencies and structure your app.",
        destination: library.Foundations.find((p) => p.slug === "installation"),
      },
      {
        label: "Typography",
        detail: "Styles for headings, paragraphs, lists...etc",
        destination: library.Foundations.find((p) => p.slug === "typography"),
      },
    ],
  },
  {
    label: "Components",
    width: 618,
    entries: [
      [
        "Alert Dialog",
        "alert-dialog",
        "A modal dialog that interrupts the user with important content and expects a response.",
      ],
      [
        "Hover Card",
        "hover-card",
        "For sighted users to preview content available behind a link.",
      ],
      [
        "Progress",
        "progress",
        "Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.",
      ],
      [
        "Scroll-area",
        "scroll-area",
        "Visually or semantically separates content.",
      ],
      [
        "Tabs",
        "tabs",
        "A set of layered sections of content—known as tab panels—that are displayed one at a time.",
      ],
      [
        "Tooltip",
        "tooltip",
        "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
      ],
    ].map(([label, slug, detail]) => ({
      label,
      detail,
      destination: library.Components.find((p) => p.slug === slug),
    })),
  },
  {
    label: "With Icon",
    width: 218,
    entries: [
      { label: "Backlog", icon: "WarningCircle" },
      { label: "To Do", icon: "CircleDashed" },
      { label: "Done", icon: "CheckCircle" },
    ],
  },
]
export function NavigationMenuDemo({
  open,
}: { open?: (page: Page) => void } = {}) {
  const { width } = useWindowDimensions()
  const palette = usePalette()
  return (
    <NavigationMenu
      label="Main navigation"
      groups={groups
        .filter((group) => group.label !== "Components" || width >= 768)
        .map((group) => ({
          label: group.label,
          width:
            group.label === "Components" && width < 1024 ? 518 : group.width,
          columns: group.label === "Components" ? 2 : 1,
          entries: group.entries.map(
            ({ label, detail, icon, destination }) => ({
              label,
              detail,
              icon: icon ? (
                <Glyph
                  name={icon}
                  size={16}
                  color={palette["muted-foreground"]}
                />
              ) : undefined,
              onPress:
                destination && open ? () => open(destination) : undefined,
            })
          ),
        }))}
      links={[{ label: "Docs", onPress: () => open?.(starting) }]}
    />
  )
}
