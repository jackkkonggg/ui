import { Text, usePalette } from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { indexOf, library, type Page } from "./catalog-model"

type Note = {
  body: string
  link?: { label: string; page: Page }
  callout?: boolean
}
const component = (slug: string) =>
  library.Components.find((page) => page.slug === slug)!
const before: Record<string, Note> = {
  chart: {
    body: "The native chart renderer draws with SVG. Explore the same datasets and chart families in the catalog.",
    link: { label: "Browse charts", page: indexOf("Charts") },
    callout: true,
  },
  direction: {
    body: "Set the reading direction for a group of controls. Use the language selector to compare Arabic, English, and Hebrew.",
  },
  form: {
    body: "Edit the username and save the form to see validation and confirmation. Reset restores the initial value.",
  },
  typography: {
    body: "These examples show Vega’s headings, body copy, and lists.",
    link: {
      label: "Explore the typography roles and font settings",
      page: library.Foundations.find((p) => p.slug === "typography")!,
    },
  },
}
const after: Record<string, Note> = {
  attachment: {
    body: "Use Attachment for files and images in chat composers, message threads, and upload lists. Each attachment can show a preview, file metadata, and upload status.",
  },
  bubble: {
    body: "Use Bubble for chat text, short replies, suggestions, and reactions. Add a Message when the conversation needs an avatar, author, or timestamp.",
    link: { label: "Message", page: component("message") },
  },
  "code-block": {
    body: "Code Block displays source, terminal output, logs, and diffs. Its toolbar controls copying and wrapping.",
  },
  combobox: {
    body: "Use Combobox when someone needs to type to find a value. Use Select for a fixed list, and Command for a list of actions.",
    link: { label: "Select", page: component("select") },
  },
  drawer: {
    body: "Open the drawer to try its controls. Use Escape on Mac or the dismiss control to return to the page.",
  },
  item: {
    body: "Use Item to group a title, description, and actions in a single row.",
  },
  label: {
    body: "Use Field for a control with a label, description, and validation message.",
    link: { label: "Field", page: component("field") },
    callout: true,
  },
  marker: {
    body: "Use Marker for inline status updates, system notes, and labeled separators in a conversation.",
  },
  message: {
    body: "Message groups the avatar, author, content, and footer for a single turn in a conversation.",
  },
  select: {
    body: "Use Vega’s Select for fixed choices on desktop and mobile. For a searchable list, use Combobox.",
    link: { label: "Combobox", page: component("combobox") },
  },
  sidebar: {
    body: "A sidebar that collapses to icons.",
    link: { label: "Browse the Blocks Library", page: indexOf("Blocks") },
  },
  toast: {
    body: "Show a brief notification after an action. The Sonner example demonstrates the same feedback pattern.",
    link: { label: "Sonner", page: component("sonner") },
  },
  trace: {
    body: "A trace groups tool calls, sources, and reasoning steps in order. Expand a step to inspect its details.",
  },
}

export function ArticleNote({
  slug,
  position,
  open,
}: {
  slug: string
  position: "before" | "after"
  open: (page: Page) => void
}) {
  const p = usePalette()
  const note = (position === "before" ? before : after)[slug]
  if (!note) return null
  return (
    <View
      style={
        note.callout
          ? {
              padding: 12,
              borderWidth: 1,
              borderColor: p.border,
              borderRadius: 8,
              backgroundColor: p.card,
            }
          : undefined
      }
    >
      <Text type="body-sm" style={{ fontSize: 15, lineHeight: 25 }}>
        {note.body}
        {note.link && (
          <>
            {" "}
            <Text
              accessibilityRole="link"
              onPress={() => open(note.link!.page)}
              style={{ fontSize: 15, textDecorationLine: "underline" }}
            >
              {note.link.label}
            </Text>
          </>
        )}
      </Text>
    </View>
  )
}
