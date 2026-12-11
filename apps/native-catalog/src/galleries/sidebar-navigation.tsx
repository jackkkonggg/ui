import {
  Action,
  DisclosureCaret,
  DisclosurePanel,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { Glyph } from "./glyph"

export interface Entry {
  title?: string
  name?: string
  isActive?: boolean
  icon?: string
  emoji?: string
  badge?: string
  items?: readonly Entry[]
  pages?: readonly Entry[]
}
export const label = (item: Entry) => item.title ?? item.name ?? ""

export function SidebarNavigationItem({
  entry,
  items = entry.items ?? entry.pages ?? [],
  selected,
  select,
  expanded = true,
  onToggle,
  subdued = false,
}: {
  entry: Entry
  items?: readonly Entry[]
  selected: string
  select: (value: string) => void
  expanded?: boolean
  onToggle?: () => void
  subdued?: boolean
}) {
  const p = usePalette()
  const title = label(entry)
  return (
    <View style={{ gap: 2 }}>
      <Action
        accessibilityLabel={title}
        active={selected === title}
        accessibilityState={onToggle ? { expanded } : undefined}
        onPress={onToggle ?? (() => select(title))}
        style={{
          minHeight: 30,
          paddingVertical: 3,
          paddingHorizontal: 8,
          gap: 6,
        }}
      >
        {entry.icon && <Glyph name={entry.icon} size={16} />}
        {entry.emoji && (
          <Text accessible={false} type="body-sm">
            {entry.emoji}
          </Text>
        )}
        <Text
          accessible={false}
          numberOfLines={1}
          type={subdued ? "caption" : "body-sm"}
          style={{
            flex: 1,
            color: subdued ? p["muted-foreground"] : p.foreground,
          }}
        >
          {title}
        </Text>
        {entry.badge && (
          <Text accessible={false} type="caption">
            {entry.badge}
          </Text>
        )}
        {onToggle && (
          <DisclosureCaret open={expanded} openAngle={90}>
            <Glyph name="CaretRight" size={14} />
          </DisclosureCaret>
        )}
      </Action>
      {items.length > 0 && (
        <DisclosurePanel open={expanded}>
          <View
            style={{
              paddingLeft: subdued ? 0 : 10,
              borderLeftWidth: subdued ? 0 : 1,
              borderColor: p.border,
            }}
          >
            {items.map((child) => (
              <Action
                key={label(child)}
                active={selected === label(child)}
                onPress={() => select(label(child))}
                style={{
                  minHeight: 30,
                  paddingVertical: 2,
                  paddingHorizontal: 8,
                }}
              >
                {label(child)}
              </Action>
            ))}
          </View>
        </DisclosurePanel>
      )}
    </View>
  )
}

export function IconButton({
  title,
  icon,
  onPress,
}: {
  title: string
  icon: string
  onPress: () => void
}) {
  return (
    <Action
      accessibilityLabel={title}
      onPress={onPress}
      style={{ paddingHorizontal: 5, justifyContent: "center" }}
    >
      <Glyph name={icon} />
    </Action>
  )
}
