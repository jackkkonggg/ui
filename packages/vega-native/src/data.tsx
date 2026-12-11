import React, { useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  Clipboard,
  ScrollView,
  View,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { Checkbox } from "./choices"
import { Button, TextField } from "./controls"
import { hoverEvents } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { DropdownMenu } from "./menus"
import { motion, useMotionValue } from "./motion"
import { Pagination } from "./navigation"

export type TableColumn = {
  key: string
  label: string
  width?: number
  fixed?: boolean
  sortable?: boolean
  render?: (row: TableRow) => React.ReactNode
  align?: "left" | "right" | "center"
}
export type TableRow = { id: string; cells: Record<string, string | number> }
type Selection = {
  showDefaultActions?: boolean
  ids: ReadonlySet<string>
  change: (ids: string[], checked: boolean) => void
}
type TableProps = {
  footer?: React.ReactNode
  columns: readonly TableColumn[]
  rows: readonly TableRow[]
  onSort?: (key: string) => void
  sortable?: string
  sort?: { key: string; descending: boolean }
  selection?: Selection
  renderRowActions?: (row: TableRow) => React.ReactNode
}
function TableRowSurface({
  selected = false,
  style,
  children,
}: {
  selected?: boolean
  style: ViewStyle
  children: React.ReactNode
}) {
  const p = usePalette()
  const [hovered, hover] = useState(false)
  const shade = useMotionValue(selected ? 1 : hovered ? 0.5 : 0, motion.snap)
  const enter = () => hover(true),
    leave = () => hover(false)
  const events = hoverEvents(enter, leave)
  return (
    <Animated.View
      {...events}
      style={[
        style,
        {
          backgroundColor: shade.interpolate({
            inputRange: [0, 1],
            outputRange: [p.muted.slice(0, 7) + "00", p.muted],
          }),
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}
export function Table({
  columns,
  footer,
  rows,
  onSort,
  sortable,
  sort,
  selection,
  renderRowActions,
}: TableProps) {
  const p = usePalette(),
    [width, measure] = useState(0)
  const defaultActions = selection && selection.showDefaultActions !== false
  const total = columns.reduce(
    (n, col) => n + (col.width ?? 110),
    (selection ? 42 : 0) + (defaultActions || renderRowActions ? 40 : 0)
  )
  const rowStyle = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderBottomWidth: 1,
    borderColor: p.border,
    minHeight: 40,
  }
  const checkStyle = {
      width: 42,
      justifyContent: "center" as const,
      alignItems: "center" as const,
    },
    all = rows.length > 0 && rows.every((r) => selection?.ids.has(r.id))
  function cell(col: TableColumn) {
    return {
      flexGrow: col.fixed ? 0 : (col.width ?? 110),
      flexBasis: col.fixed ? (col.width ?? 110) : 0,
      paddingHorizontal: 8,
      paddingVertical: 8,
      alignItems:
        col.align === "right"
          ? ("flex-end" as const)
          : col.align === "center"
            ? ("center" as const)
            : ("flex-start" as const),
    }
  }
  return (
    <View onLayout={(e) => measure(e.nativeEvent.layout.width)}>
      <ScrollView horizontal keyboardShouldPersistTaps="handled">
        <View style={{ width: Math.max(width, total) }}>
          <TableRowSurface style={rowStyle}>
            {selection && (
              <View style={checkStyle}>
                <Checkbox
                  hideLabel
                  label="Select all rows"
                  checked={all}
                  onCheckedChange={(yes) =>
                    selection.change(
                      rows.map((r) => r.id),
                      yes
                    )
                  }
                />
              </View>
            )}
            {columns.map((col) => (
              <View key={col.key} style={cell(col)}>
                {onSort &&
                col.sortable !== false &&
                (!sortable || col.key === sortable) ? (
                  <Action
                    accessibilityLabel={"Sort by " + col.label}
                    onPress={() => onSort(col.key)}
                    style={{
                      minHeight: 22,
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                    }}
                  >
                    <Text accessible={false} type="label">
                      {col.label}
                    </Text>
                    {sort?.key === col.key ? (
                      <Text accessible={false} type="caption">
                        {sort.descending ? "↓" : "↑"}
                      </Text>
                    ) : (
                      <Icon name="caret-down" size={12} />
                    )}
                  </Action>
                ) : (
                  <Text type="label">{col.label}</Text>
                )}
              </View>
            ))}
            {(defaultActions || renderRowActions) && (
              <View style={{ width: 40 }} />
            )}
          </TableRowSurface>
          {rows.map((row) => (
            <TableRowSurface
              key={row.id}
              style={rowStyle}
              selected={selection?.ids.has(row.id)}
            >
              {selection && (
                <View style={checkStyle}>
                  <Checkbox
                    hideLabel
                    label={"Select " + row.id}
                    checked={selection.ids.has(row.id)}
                    onCheckedChange={(yes) => selection.change([row.id], yes)}
                  />
                </View>
              )}
              {columns.map((col) => (
                <View key={col.key} style={cell(col)}>
                  {col.render ? (
                    col.render(row)
                  ) : (
                    <Text
                      type="body-sm"
                      accessibilityLabel={
                        col.label + ", " + (row.cells[col.key] ?? "")
                      }
                    >
                      {row.cells[col.key] ?? ""}
                    </Text>
                  )}
                </View>
              ))}
              {renderRowActions ? (
                <View style={{ width: 40 }}>{renderRowActions(row)}</View>
              ) : (
                defaultActions && (
                  <View style={{ width: 40 }}>
                    <DropdownMenu
                      bare
                      label={"Actions for " + row.id}
                      trigger={<Text accessibilityElementsHidden>···</Text>}
                      triggerStyle={{
                        width: 32,
                        justifyContent: "center",
                        minHeight: 32,
                        paddingHorizontal: 0,
                        paddingVertical: 0,
                      }}
                      heading="Actions"
                      actions={[
                        {
                          label: "Copy payment ID",
                          value: "copy",
                          onSelect: () => Clipboard.setString(row.id),
                        },
                        {
                          label: "View customer",
                          value: "customer",
                          group: "#details",
                          children: [
                            {
                              label: String(row.cells.email ?? row.id),
                              value: "email",
                            },
                          ],
                        },
                        {
                          label: "View payment details",
                          value: "payment",
                          group: "#details",
                          children: columns.map((c) => ({
                            label: c.label + ": " + row.cells[c.key],
                            value: c.key,
                          })),
                        },
                      ]}
                    />
                  </View>
                )
              )}
            </TableRowSurface>
          ))}
          {footer}
        </View>
      </ScrollView>
    </View>
  )
}
export function DataTable({
  columns,
  rows,
  pageSize = 5,
  filterColumn,
  filterPlaceholder = "Search…",
  selectable = false,
}: {
  columns: readonly TableColumn[]
  rows: readonly TableRow[]
  pageSize?: number
  filterColumn?: string
  filterPlaceholder?: string
  selectable?: boolean
}) {
  const p = usePalette(),
    [query, change] = useState(""),
    [page, go] = useState(1),
    [sort, setSort] = useState<{ key: string; descending: boolean }>(),
    [selected, select] = useState<Set<string>>(new Set()),
    [hidden, hide] = useState<string[]>([])
  const filtered = rows.filter((row) =>
    columns.some(
      (c) =>
        (!filterColumn || c.key === filterColumn) &&
        String(row.cells[c.key] ?? "")
          .toLowerCase()
          .includes(query.toLowerCase())
    )
  )
  if (sort)
    filtered.sort((a, b) => {
      const n = String(a.cells[sort.key] ?? "").localeCompare(
        String(b.cells[sort.key] ?? ""),
        undefined,
        { numeric: true }
      )
      return sort.descending ? -n : n
    })
  const size = Math.max(1, pageSize),
    count = Math.max(1, Math.ceil(filtered.length / size)),
    current = Math.min(page, count),
    visible = columns.filter((c) => !hidden.includes(c.key))
  function toggle(ids: string[], yes: boolean) {
    select((prev) => {
      const next = new Set(prev)
      for (const id of ids) {
        if (yes) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }
  return (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <View style={{ flex: 1, maxWidth: selectable ? 384 : undefined }}>
          <TextField
            hideLabel={selectable}
            label={filterColumn ? "Filter " + filterColumn : "Filter rows"}
            placeholder={filterPlaceholder}
            value={query}
            onChangeText={(q) => {
              change(q)
              go(1)
            }}
          />
        </View>
        {selectable && (
          <DropdownMenu
            label="Columns"
            align="end"
            trigger={
              <>
                <Text type="label">Columns</Text>
                <Icon name="caret-down" size={14} />
              </>
            }
            actions={columns.map((c) => ({
              label: c.label,
              value: c.key,
              checked: !hidden.includes(c.key),
              disabled: visible.length === 1 && visible[0].key === c.key,
              onSelect: () =>
                hide(
                  hidden.includes(c.key)
                    ? hidden.filter((h) => h !== c.key)
                    : [...hidden, c.key]
                ),
            }))}
          />
        )}
      </View>
      <View
        style={
          selectable
            ? {
                borderColor: p.border,
                borderWidth: 1,
                borderRadius: radii.md,
                overflow: "hidden",
              }
            : undefined
        }
      >
        <Table
          columns={visible}
          rows={filtered.slice((current - 1) * size, current * size)}
          sort={sort}
          sortable={filterColumn}
          selection={selectable ? { ids: selected, change: toggle } : undefined}
          onSort={(key) => {
            setSort({ key, descending: sort?.key === key && !sort.descending })
            go(1)
          }}
        />
        {!filtered.length && (
          <Text style={{ padding: 20, textAlign: "center" }}>No results.</Text>
        )}
      </View>
      {selectable ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
            {filtered.filter((row) => selected.has(row.id)).length} of{" "}
            {filtered.length} row(s) selected.
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              variant="outline"
              size="sm"
              disabled={current === 1}
              onPress={() => go(current - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={current === count}
              onPress={() => go(current + 1)}
            >
              Next
            </Button>
          </View>
        </View>
      ) : (
        <Pagination page={current} count={count} onPageChange={go} />
      )}
    </View>
  )
}
