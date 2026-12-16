import React, { useRef, useState } from "react"
import {
  Action,
  Badge,
  Button,
  Chart,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  Icon,
  Input,
  Overlay,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  type TableColumn,
  type TableRow,
  usePalette,
} from "@jackkkonggg/vega-native"
import { ScrollView, View } from "react-native"

import { Glyph } from "./glyph"
import { charts, datasets, documents } from "./registry.generated"

type DocumentRow = {
  [K in keyof (typeof documents)[number]]: K extends "id" ? number : string
}
const options = (labels: string[]) =>
  labels.map((label) => ({ label, value: label }))
const views = options([
  "Outline",
  "Past Performance",
  "Key Personnel",
  "Focus Documents",
])
const reviewers = options(["Eddie Lake", "Jamik Tashpulatov"])
const editorReviewers = options([
  ...new Set([
    "Eddie Lake",
    "Jamik Tashpulatov",
    "Emily Whalen",
    ...documents.map((row) => row.reviewer),
  ]),
])
const statuses = options(["Done", "In Process", "In Progress", "Not Started"])
const types = options([...new Set<string>(documents.map((row) => row.type))])
const pageSizes = options(["10", "20", "30", "40", "50"])
const rowStyle = { flexDirection: "row", alignItems: "center", gap: 8 } as const

export function useDocuments() {
  const [records, setRecords] = useState<readonly DocumentRow[]>(documents)
  const [draft, edit] = useState<DocumentRow | null>(null)
  const [view, setView] = useState("Outline")
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("All")
  const [selected, setSelected] = useState(new Set<string>())
  function add(source?: DocumentRow) {
    const id = Math.max(0, ...records.map((row) => row.id)) + 1
    setView("Outline")
    setPage(0)
    setSearch("")
    setStatus("All")
    edit(
      source
        ? { ...source, id, header: `${source.header} (copy)` }
        : {
            id,
            header: "Untitled document",
            type: "Narrative",
            status: "In Process",
            reviewer: "Assign reviewer",
            target: "0",
            limit: "0",
          }
    )
  }
  function save(item: DocumentRow) {
    setRecords((current) =>
      current.some((row) => row.id === item.id)
        ? current.map((row) => (row.id === item.id ? item : row))
        : [item, ...current]
    )
  }
  function change(ids: string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }
  function reorder(from: string, to: string) {
    setRecords((current) => {
      const next = [...current]
      const start = next.findIndex((row) => row.id === Number(from))
      const end = next.findIndex((row) => row.id === Number(to))
      if (start < 0 || end < 0) return current
      const [moving] = next.splice(start, 1)
      next.splice(end, 0, moving)
      return next
    })
  }
  return {
    records,
    setRecords,
    draft,
    edit,
    add,
    save,
    view,
    setView,
    page,
    setPage,
    selected,
    change,
    reorder,
    search,
    setSearch,
    status,
    setStatus,
  }
}

type Documents = ReturnType<typeof useDocuments>

export function DashboardTable({
  table,
  width,
  desktop,
  searchable,
  wide,
}: {
  table: Documents
  width: number
  desktop: boolean
  searchable: boolean
  wide: boolean
}) {
  const p = usePalette()
  const [hidden, setHidden] = useState<string[]>([])
  const [favorites, setFavorites] = useState<number[]>([])
  const [size, setSize] = useState(10)
  const anchor = useRef<View>(null)
  const {
    records,
    edit,
    add,
    save,
    view,
    setView,
    setPage,
    selected,
    change,
    reorder,
  } = table
  const filtered = searchable
    ? records.filter(
        (row) =>
          row.header.toLowerCase().includes(table.search.toLowerCase()) &&
          (table.status === "All" || row.status === table.status)
      )
    : records
  const count = Math.max(1, Math.ceil(filtered.length / size))
  const page = Math.min(table.page, count - 1)
  const visible = filtered.slice(page * size, (page + 1) * size)
  const itemFor = (row: TableRow) =>
    visible.find((item) => item.id === Number(row.id))!
  const columns: TableColumn[] = [
    {
      key: "header",
      label: "Header",
      width: 235,
      render: (row) => (
        <Action
          onPress={() => edit(itemFor(row))}
          style={{ paddingHorizontal: 0, paddingVertical: 0, minHeight: 32 }}
        >
          {favorites.includes(Number(row.id)) && (
            <Glyph name="Star" size={14} />
          )}
          <Text type="label" numberOfLines={1} style={{ flexShrink: 1 }}>
            {row.cells.header}
          </Text>
        </Action>
      ),
    },
    {
      key: "type",
      label: "Section Type",
      width: 165,
      render: (row) => (
        <Badge variant="outline" textColor={p["muted-foreground"]}>
          {String(row.cells.type)}
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: 125,
      render: (row) => (
        <Badge variant="outline" textColor={p["muted-foreground"]}>
          {row.cells.status === "Done" ? (
            <Glyph name="CheckCircle" color="#22c55e" size={13} />
          ) : (
            <Icon name="spinner" size={13} />
          )}
          {String(row.cells.status)}
        </Badge>
      ),
    },
    ...(["target", "limit"] as const).map((key) => ({
      key,
      label: key === "target" ? "Target" : "Limit",
      align: "right" as const,
      width: 80,
      fixed: true,
      render: (row: TableRow) => (
        <Input
          aria-label={`${row.cells.header} ${key}`}
          value={String(row.cells[key])}
          style={{
            width: 64,
            minHeight: 32,
            paddingVertical: 4,
            paddingHorizontal: 6,
            textAlign: "right",
            backgroundColor: "transparent",
            borderColor: "transparent",
          }}
          onValueChange={(value) => save({ ...itemFor(row), [key]: value })}
        />
      ),
    })),
    {
      key: "reviewer",
      label: "Reviewer",
      width: 182,
      render: (row) =>
        row.cells.reviewer === "Assign reviewer" ? (
          <View style={{ width: "100%" }}>
            <Select
              value={null}
              onValueChange={(reviewer) => save({ ...itemFor(row), reviewer })}
            >
              <SelectTrigger
                aria-label={`Reviewer for ${row.cells.header}`}
                size="sm"
              >
                <SelectValue placeholder="Assign reviewer" />
              </SelectTrigger>
              <SelectContent>
                {reviewers.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </View>
        ) : (
          <Text type="body-sm">{row.cells.reviewer}</Text>
        ),
    },
  ]
  const navigation = [
    {
      label: "first",
      icon: "CaretDoubleLeft",
      target: 0,
      disabled: page === 0,
    },
    {
      label: "previous",
      icon: "CaretLeft",
      target: page - 1,
      disabled: page === 0,
    },
    {
      label: "next",
      icon: "CaretRight",
      target: page + 1,
      disabled: page === count - 1,
    },
    {
      label: "last",
      icon: "CaretDoubleRight",
      target: count - 1,
      disabled: page === count - 1,
    },
  ]
  return (
    <View style={{ gap: 24, width }}>
      <View
        style={[
          rowStyle,
          { justifyContent: "space-between", flexWrap: "wrap" },
        ]}
      >
        {width >= 864 ? (
          <Tabs value={view} onValueChange={setView}>
            <TabsList aria-label="View">
              {views.map((option, index) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                  {(index === 1 || index === 2) && (
                    <Badge
                      variant="secondary"
                      style={{
                        borderRadius: 10,
                        paddingHorizontal: 5,
                        alignSelf: "center",
                      }}
                    >
                      {index === 1 ? "3" : "2"}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : (
          <View
            style={{ width: view === "Outline" ? 108 : 164, flexShrink: 1 }}
          >
            <Select value={view} onValueChange={setView}>
              <SelectTrigger aria-label="View" size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent width={180}>
                {views.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </View>
        )}
        <View style={rowStyle}>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Columns"
              style={{
                minHeight: 32,
                paddingVertical: 4,
                paddingHorizontal: 8,
              }}
            >
              {
                <>
                  <Glyph name="Table" size={15} />
                  <Text type="label">Columns</Text>
                  <Glyph name="CaretDown" size={14} />
                </>
              }
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" width={162}>
              {columns.slice(1).map(({ key, label }) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={!hidden.includes(key)}
                  onCheckedChange={() =>
                    setHidden((current) =>
                      current.includes(key)
                        ? current.filter((item) => item !== key)
                        : [...current, key]
                    )
                  }
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {desktop ? (
            <Button
              ref={anchor}
              size="sm"
              variant="outline"
              onClick={() => add()}
            >
              <Icon name="plus" />
              Add Section
            </Button>
          ) : (
            <Button
              ref={anchor}
              size="icon-sm"
              variant="outline"
              aria-label="Add Section"
              onClick={() => add()}
            >
              <Icon name="plus" />
            </Button>
          )}
        </View>
      </View>
      {view === "Outline" ? (
        <View style={{ gap: 16 }}>
          {searchable && (
            <View style={rowStyle}>
              <View style={{ flex: 1 }}>
                <Field>
                  <FieldLabel>Search documents</FieldLabel>
                  <Input
                    value={table.search}
                    onValueChange={(value) => {
                      table.setSearch(value)
                      setPage(0)
                    }}
                  />
                </Field>
              </View>
              <View style={{ width: 130 }}>
                <Field>
                  <FieldLabel>Status</FieldLabel>
                  <Select
                    value={table.status}
                    onValueChange={(value) => {
                      table.setStatus(value)
                      setPage(0)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[{ label: "All", value: "All" }, ...statuses].map(
                        (option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </Field>
              </View>
            </View>
          )}
          <View
            style={{
              overflow: "hidden",
              borderRadius: 8,
              borderColor: p.border,
              borderWidth: 1,
            }}
          >
            <Table
              columns={columns.filter(({ key }) => !hidden.includes(key))}
              rows={visible.map(({ id, ...cells }) => ({
                id: String(id),
                cells,
              }))}
              headerStyle={{ backgroundColor: p.muted }}
              selection={{ ids: selected, change }}
              onReorder={reorder}
              renderRowActions={(row) => {
                const item = itemFor(row)
                const favorite = favorites.includes(item.id)
                return (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label={`Actions for ${item.header}`}
                      style={{
                        width: 32,
                        minHeight: 32,
                        paddingHorizontal: 0,
                        justifyContent: "center",
                      }}
                    >
                      {
                        <View style={{ transform: [{ rotate: "90deg" }] }}>
                          <Glyph name="DotsThree" size={18} />
                        </View>
                      }
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" width={150}>
                      <DropdownMenuItem key="edit" onSelect={() => edit(item)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem key="copy" onSelect={() => add(item)}>
                        Make a copy
                      </DropdownMenuItem>
                      <DropdownMenuCheckboxItem
                        key="favorite"
                        checked={favorite}
                        onCheckedChange={() =>
                          setFavorites(
                            favorite
                              ? favorites.filter((id) => id !== item.id)
                              : [...favorites, item.id]
                          )
                        }
                      >
                        Favorite
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        key="delete"
                        onSelect={() => {
                          table.setRecords((current) =>
                            current.filter((entry) => entry.id !== item.id)
                          )
                          change([row.id], false)
                          setFavorites((current) =>
                            current.filter((id) => id !== item.id)
                          )
                          setPage(
                            Math.min(
                              page,
                              Math.max(
                                0,
                                Math.ceil((filtered.length - 1) / size) - 1
                              )
                            )
                          )
                        }}
                        variant="destructive"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )
              }}
            />
            {!filtered.length && (
              <Text style={{ padding: 24, textAlign: "center" }}>
                No results.
              </Text>
            )}
          </View>
          <View
            style={[
              rowStyle,
              {
                paddingHorizontal: 12,
                justifyContent: "space-between",
                flexWrap: "wrap",
              },
            ]}
          >
            {desktop && (
              <>
                <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
                  {
                    filtered.filter((item) => selected.has(String(item.id)))
                      .length
                  }{" "}
                  of {filtered.length} row(s) selected.
                </Text>
                <View style={rowStyle}>
                  <Text type="label">Rows per page</Text>
                  <View style={{ width: 80 }}>
                    <Select
                      value={String(size)}
                      onValueChange={(value) => {
                        setPage(Math.floor((page * size) / Number(value)))
                        setSize(Number(value))
                      }}
                    >
                      <SelectTrigger aria-label="Rows per page" size="sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {pageSizes.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </View>
                </View>
              </>
            )}
            <Text type="label">
              Page {page + 1} of {count}
            </Text>
            <View style={rowStyle}>
              {(desktop ? navigation : navigation.slice(1, 3)).map(
                ({ label, icon, target, disabled }) => (
                  <Action
                    key={label}
                    framed
                    disabled={disabled}
                    accessibilityLabel={`Go to ${label} page`}
                    onPress={() => setPage(target)}
                    style={{
                      width: 32,
                      minHeight: 32,
                      justifyContent: "center",
                      paddingHorizontal: 0,
                    }}
                  >
                    <Glyph name={icon} size={16} />
                  </Action>
                )
              )}
            </View>
          </View>
        </View>
      ) : (
        <View
          style={{
            width: "100%",
            aspectRatio: 16 / 9,
            borderRadius: 8,
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: p.border,
          }}
        />
      )}
      {table.draft && (
        <Overlay
          returnFocus={anchor}
          trapFocus
          placement={wide ? "sheet" : "drawer"}
          side={wide ? "right" : "bottom"}
          onDismiss={() => edit(null)}
        >
          <DocumentEditor item={table.draft} desktop={wide} table={table} />
        </Overlay>
      )}
    </View>
  )
}

function DocumentEditor({
  item,
  desktop,
  table,
}: {
  item: DocumentRow
  desktop: boolean
  table: Documents
}) {
  const p = usePalette()
  const chart = charts.find((entry) => entry.slug === "chart-area-stacked")
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 16, padding: 16 }}
    >
      <View style={{ gap: 4 }}>
        <Text type="heading">{item.header}</Text>
        <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
          Showing total visitors for the last 6 months
        </Text>
      </View>
      {desktop && chart && (
        <>
          <Chart
            label="Total visitors"
            kind="area"
            variant="stacked"
            data={datasets[chart.dataIndex]}
            height={150}
            showXAxis={false}
            series={[
              { key: "mobile", label: "Mobile" },
              { key: "desktop", label: "Desktop" },
            ]}
          />
          <Text type="label">Trending up by 5.2% this month</Text>
        </>
      )}
      <Field>
        <FieldLabel>Header</FieldLabel>
        <Input
          value={item.header}
          onValueChange={(header) => table.edit({ ...item, header })}
        />
      </Field>
      <View style={rowStyle}>
        <View style={{ flex: 1 }}>
          <Field>
            <FieldLabel>Type</FieldLabel>
            <Select
              value={item.type}
              onValueChange={(type) => table.edit({ ...item, type })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {types.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </View>
        <View style={{ flex: 1 }}>
          <Field>
            <FieldLabel>Status</FieldLabel>
            <Select
              value={item.status}
              onValueChange={(status) => table.edit({ ...item, status })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </View>
      </View>
      <View style={rowStyle}>
        <View style={{ flex: 1 }}>
          <Field>
            <FieldLabel>Target</FieldLabel>
            <Input
              value={item.target}
              onValueChange={(target) => table.edit({ ...item, target })}
            />
          </Field>
        </View>
        <View style={{ flex: 1 }}>
          <Field>
            <FieldLabel>Limit</FieldLabel>
            <Input
              value={item.limit}
              onValueChange={(limit) => table.edit({ ...item, limit })}
            />
          </Field>
        </View>
      </View>
      <Field>
        <FieldLabel>Reviewer</FieldLabel>
        <Select
          value={item.reviewer}
          onValueChange={(reviewer) => table.edit({ ...item, reviewer })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {editorReviewers.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Button
        disabled={!item.header.trim()}
        onClick={() => {
          table.save(item)
          table.edit(null)
        }}
      >
        Submit
      </Button>
      <Button variant="outline" onClick={() => table.edit(null)}>
        Done
      </Button>
    </ScrollView>
  )
}
