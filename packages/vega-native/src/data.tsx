import React, { useRef, useState } from "react"
import { controlHeights } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  PanResponder,
  ScrollView,
  View,
  type LayoutRectangle,
  type ViewProps,
  type ViewStyle,
} from "react-native"

import { Action } from "./action"
import { Checkbox } from "./choices"
import { controlHeight } from "./controls"
import { Button, Input } from "./controls"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { hoverEvents, macCursor } from "./focus"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { MorphIcon } from "./morph-icon"
import { motion, useMotionValue } from "./motion"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./pagination"
import { useControlRadii } from "./radius"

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
  variant?: "default" | "prose"
  footer?: React.ReactNode
  columns: readonly TableColumn[]
  rows: readonly TableRow[]
  onSort?: (key: string) => void
  sortable?: string
  sort?: { key: string; descending: boolean }
  selection?: Selection
  headerStyle?: ViewStyle
  onReorder?: (from: string, to: string) => void
  renderRowActions?: (row: TableRow) => React.ReactNode
}

function DragHandle({
  move,
  offset,
}: {
  move: (direction: number) => void
  offset: (dy: number, drop: boolean) => void
}) {
  const palette = usePalette()
  const onDrag = useRef(offset)
  onDrag.current = offset
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, { dy }) => onDrag.current(dy, false),
      onPanResponderRelease: (_, { dy }) => onDrag.current(dy, true),
      onPanResponderTerminationRequest: () => false,
      onPanResponderTerminate: () => onDrag.current(0, true),
    })
  )
  return (
    <View
      {...responder.panHandlers}
      {...keyboardProps(["ArrowUp", "ArrowDown"], (key) =>
        move(key === "ArrowUp" ? -1 : 1)
      )}
      accessible
      focusable
      accessibilityRole="adjustable"
      accessibilityLabel="Drag to reorder"
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) =>
        move(nativeEvent.actionName === "increment" ? 1 : -1)
      }
      style={{
        width: 32,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
        ...macCursor("pointer"),
      }}
    >
      <View
        pointerEvents="none"
        style={{ width: 8, gap: 2, flexDirection: "row", flexWrap: "wrap" }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={{
              width: 3,
              height: 3,
              borderRadius: 2,
              backgroundColor: palette["muted-foreground"],
            }}
          />
        ))}
      </View>
    </View>
  )
}
function TableRowSurface({
  selected = false,
  onLayout,
  style,
  children,
}: {
  selected?: boolean
  onLayout?: ViewProps["onLayout"]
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
      onLayout={onLayout}
      style={[
        {
          backgroundColor: shade.interpolate({
            inputRange: [0, 1],
            outputRange: [p.muted.slice(0, 7) + "00", p.muted],
          }),
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  )
}
export function Table({
  variant = "default",
  columns,
  footer,
  rows,
  onSort,
  sortable,
  sort,
  selection,
  headerStyle,
  onReorder,
  renderRowActions,
}: TableProps) {
  const p = usePalette(),
    [width, measure] = useState(0)
  const prose = variant === "prose"
  const checkWidth = onReorder ? 42 : 24
  const actionWidth = 40
  const total = columns.reduce(
    (n, col) => n + (col.width ?? 110),
    (selection ? checkWidth : 0) +
      (renderRowActions ? actionWidth : 0) +
      (onReorder ? 32 : 0)
  )
  const layouts = useRef(new Map<string, LayoutRectangle>())
  const [drag, setDrag] = useState<{ id: string; dy: number } | null>(null)
  function reorder(id: string, dy: number, drop: boolean) {
    if (!drop) return setDrag({ id, dy })
    setDrag(null)
    const source = layouts.current.get(id)
    if (!source || !dy) return
    const y = source.y + source.height / 2 + dy
    const target =
      rows.find((row) => {
        const layout = layouts.current.get(row.id)
        return layout && y < layout.y + layout.height
      }) ?? rows[rows.length - 1]
    if (target && target.id !== id) onReorder?.(id, target.id)
  }
  const rowStyle = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderBottomWidth: 1,
    borderColor: p.border,
    minHeight: controlHeight(controlHeights.default),
  }
  const checkStyle = {
      width: checkWidth,
      flexGrow: onReorder ? 0 : checkWidth,
      paddingLeft: onReorder ? 12 : 8,
      justifyContent: "center" as const,
    },
    selectedCount = rows.filter((row) => selection?.ids.has(row.id)).length,
    all = selectedCount > 0 && selectedCount === rows.length
  const actionStyle = {
    width: actionWidth,
    flexGrow: onReorder ? 0 : actionWidth,
  }
  function cell(col: TableColumn, header = false) {
    return {
      flexGrow: col.fixed ? 0 : (col.width ?? 110),
      flexBasis: col.width ?? 110,
      paddingHorizontal: prose ? 16 : 8,
      ...(prose && {
        borderLeftWidth: 1,
        borderColor: p.border,
        alignSelf: "stretch" as const,
        justifyContent: "center" as const,
      }),
      paddingVertical: header ? 0 : 8,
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
        <View
          style={{
            width: Math.max(width, total),
            ...(prose && {
              borderRightWidth: 1,
              borderTopWidth: 1,
              borderColor: p.border,
            }),
          }}
        >
          <TableRowSurface
            style={{
              ...rowStyle,
              ...headerStyle,
            }}
          >
            {onReorder && <View style={{ width: 32 }} />}
            {selection && (
              <View style={checkStyle}>
                <Checkbox
                  style={{
                    minHeight: controlHeight(controlHeights.default),
                    borderWidth: 0,
                  }}
                  aria-label="Select all rows"
                  checked={selectedCount > 0 && !all ? "indeterminate" : all}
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
              <View key={col.key} style={cell(col, true)}>
                {onSort &&
                col.sortable !== false &&
                (!sortable || col.key === sortable) ? (
                  <Action
                    accessibilityLabel={"Sort by " + col.label}
                    accessibilityValue={
                      sort?.key === col.key
                        ? { text: sort.descending ? "Descending" : "Ascending" }
                        : undefined
                    }
                    onPress={() => onSort(col.key)}
                    style={{
                      minHeight: controlHeight(controlHeights.default),
                      paddingVertical: 0,
                      paddingHorizontal: 14,
                    }}
                  >
                    <Text
                      accessible={false}
                      type="label"
                      style={{ lineHeight: 20 }}
                    >
                      {col.label}
                    </Text>
                    {!sortable && sort?.key === col.key ? (
                      <Text accessible={false} type="caption">
                        {sort.descending ? "↓" : "↑"}
                      </Text>
                    ) : (
                      <Icon name="arrows-down-up" size={16} />
                    )}
                  </Action>
                ) : (
                  <Text
                    type="label"
                    style={{
                      lineHeight: 20,
                      ...(prose && { fontWeight: "700" as const }),
                    }}
                  >
                    {col.label}
                  </Text>
                )}
              </View>
            ))}
            {renderRowActions && <View style={actionStyle} />}
          </TableRowSurface>
          {rows.map((row, index) => (
            <TableRowSurface
              key={row.id}
              onLayout={
                onReorder &&
                ((event) =>
                  layouts.current.set(row.id, event.nativeEvent.layout))
              }
              style={
                drag?.id === row.id
                  ? {
                      ...rowStyle,
                      zIndex: 1,
                      transform: [{ translateY: drag.dy }],
                    }
                  : !prose && !footer && index === rows.length - 1
                    ? { ...rowStyle, borderBottomWidth: 0 }
                    : rowStyle
              }
              selected={
                (prose && index % 2 === 1) ||
                selection?.ids.has(row.id) ||
                drag?.id === row.id
              }
            >
              {onReorder && (
                <DragHandle
                  move={(delta) => {
                    const target = rows[index + delta]
                    if (target) onReorder(row.id, target.id)
                  }}
                  offset={(dy, drop) => reorder(row.id, dy, drop)}
                />
              )}
              {selection && (
                <View style={checkStyle}>
                  <Checkbox
                    style={{
                      minHeight: controlHeight(controlHeights.default),
                      borderWidth: 0,
                    }}
                    aria-label={"Select " + row.id}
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
                      style={{ lineHeight: 20 }}
                      accessibilityLabel={
                        col.label + ", " + (row.cells[col.key] ?? "")
                      }
                    >
                      {row.cells[col.key] ?? ""}
                    </Text>
                  )}
                </View>
              ))}
              {renderRowActions && (
                <View style={actionStyle}>{renderRowActions(row)}</View>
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
  renderRowActions,
}: {
  columns: readonly TableColumn[]
  rows: readonly TableRow[]
  pageSize?: number
  filterColumn?: string
  filterPlaceholder?: string
  selectable?: boolean
  renderRowActions?: TableProps["renderRowActions"]
}) {
  const radii = useControlRadii()
  const p = usePalette(),
    [columnsOpen, setColumnsOpen] = useState(false),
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
    <View style={selectable ? { gap: 16, paddingVertical: 16 } : { gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: selectable ? 0 : 8,
        }}
      >
        <View style={{ flex: 1, maxWidth: selectable ? 384 : undefined }}>
          <Input
            aria-label={filterColumn ? "Filter " + filterColumn : "Filter rows"}
            placeholder={filterPlaceholder}
            value={query}
            onValueChange={(q) => {
              change(q)
              go(1)
            }}
          />
        </View>
        {selectable && (
          <DropdownMenu open={columnsOpen} onOpenChange={setColumnsOpen}>
            <DropdownMenuTrigger
              style={{ minHeight: controlHeight(controlHeights.default) }}
            >
              Columns
              <MorphIcon name="chevron" active={columnsOpen} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {columns.map((c) => (
                <DropdownMenuCheckboxItem
                  key={c.key}
                  checked={!hidden.includes(c.key)}
                  disabled={visible.length === 1 && visible[0].key === c.key}
                  onCheckedChange={(show) =>
                    hide(
                      show
                        ? hidden.filter((h) => h !== c.key)
                        : [...hidden, c.key]
                    )
                  }
                >
                  {c.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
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
          renderRowActions={renderRowActions}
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
            gap: 8,
          }}
        >
          <Text
            type="body-sm"
            style={{
              flexShrink: 1,
              lineHeight: 20,
              color: p["muted-foreground"],
            }}
          >
            {filtered.filter((row) => selected.has(row.id)).length} of{" "}
            {filtered.length} row(s) selected.
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              variant="outline"
              size="sm"
              disabled={current === 1}
              onClick={() => go(current - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={current === count}
              onClick={() => go(current + 1)}
            >
              Next
            </Button>
          </View>
        </View>
      ) : (
        <PageControls page={current} count={count} go={go} />
      )}
    </View>
  )
}

/** Three page numbers around the current page, with an ellipsis where pages are left out. */
function PageControls({
  page,
  count,
  go,
}: {
  page: number
  count: number
  go: (next: number) => void
}) {
  const first = Math.max(1, Math.min(count - 2, page - 1))
  const shown = Array.from(
    { length: Math.min(3, Math.max(0, count)) },
    (_, i) => first + i
  )
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          />
        </PaginationItem>
        {first > 1 && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {shown.map((n) => (
          <PaginationItem key={n}>
            <PaginationLink isActive={n === page} onClick={() => go(n)}>
              {String(n)}
            </PaginationLink>
          </PaginationItem>
        ))}
        {first + 2 < count && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationNext
            disabled={page >= count}
            onClick={() => go(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
