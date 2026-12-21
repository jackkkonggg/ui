import React, { useRef, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import startingTasks from "../tasks.json"
import { Glyph } from "./glyph"

type Task = (typeof startingTasks)[number]
type TaskOption = { value: string; label: string; icon: string }
const statuses: TaskOption[] = [
  { value: "backlog", label: "Backlog", icon: "Question" },
  { value: "todo", label: "Todo", icon: "Circle" },
  { value: "in progress", label: "In Progress", icon: "Timer" },
  { value: "done", label: "Done", icon: "CheckCircle" },
  { value: "canceled", label: "Canceled", icon: "Prohibit" },
]
const priorities: TaskOption[] = [
  { value: "low", label: "Low", icon: "CaretDown" },
  { value: "medium", label: "Medium", icon: "ArrowRight" },
  { value: "high", label: "High", icon: "ArrowUp" },
]
const row = {
  flexDirection: "row" as const,
  alignItems: "center" as const,
  gap: 8,
}
const iconButton = {
  minHeight: 32,
  width: 32,
  paddingVertical: 0,
  paddingHorizontal: 0,
  justifyContent: "center" as const,
}
const capitalize = (value: string) =>
  value.slice(0, 1).toUpperCase() + value.slice(1)
const toggle = (list: string[], value: string) =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value]

function Facet({
  label,
  options,
  selected,
  change,
}: {
  label: string
  options: TaskOption[]
  selected: string[]
  change: (next: string[]) => void
}) {
  return (
    <V.DropdownMenu>
      <V.DropdownMenuTrigger
        aria-label={label}
        style={{
          minHeight: 32,
          paddingVertical: 0,
          borderStyle: "dashed",
          paddingHorizontal: 10,
        }}
      >
        {
          <>
            <Glyph name="PlusCircle" size={16} />
            <V.Text type="label">{label}</V.Text>
            {!!selected.length && (
              <V.Badge variant="outline">{String(selected.length)}</V.Badge>
            )}
          </>
        }
      </V.DropdownMenuTrigger>
      <V.DropdownMenuContent>
        {options.map(({ value, label, icon }) => (
          <V.DropdownMenuCheckboxItem
            key={value}
            checked={selected.includes(value)}
            onCheckedChange={() => change(toggle(selected, value))}
          >
            <Glyph name={icon} size={16} />
            {label}
          </V.DropdownMenuCheckboxItem>
        ))}
      </V.DropdownMenuContent>
    </V.DropdownMenu>
  )
}
function OptionCell({
  value,
  options,
}: {
  value: string
  options: TaskOption[]
}) {
  const p = V.usePalette(),
    option = options.find((item) => item.value === value)
  if (!option) return <V.Text type="body-sm">{value}</V.Text>
  return (
    <View style={row}>
      <Glyph name={option.icon} size={16} color={p["muted-foreground"]} />
      <V.Text type="body-sm">{option.label}</V.Text>
    </View>
  )
}
const columns: V.TableColumn[] = [
  { key: "id", label: "Task", fixed: true, width: 94, sortable: false },
  {
    key: "title",
    label: "Title",
    width: 220,
    render: ({ cells }) => (
      <View style={{ ...row, width: "100%" }}>
        <V.Badge variant="outline">{capitalize(String(cells.label))}</V.Badge>
        <View style={{ flex: 1, minWidth: 0 }}>
          <V.Text
            type="body-sm"
            numberOfLines={1}
            style={{ fontWeight: "500" }}
          >
            {cells.title}
          </V.Text>
        </View>
      </View>
    ),
  },
  {
    key: "status",
    label: "Status",
    fixed: true,
    width: 116,
    render: ({ cells }) => (
      <OptionCell value={String(cells.status)} options={statuses} />
    ),
  },
  {
    key: "priority",
    label: "Priority",
    fixed: true,
    width: 90,
    render: ({ cells }) => (
      <OptionCell value={String(cells.priority)} options={priorities} />
    ),
  },
]

export function Tasks() {
  const p = V.usePalette(),
    [tasks, setTasks] = useState(startingTasks),
    [width, measure] = useState(0)
  const [status, setStatus] = useState<string[]>([]),
    [priority, setPriority] = useState<string[]>([]),
    [query, search] = useState("")
  const [selected, select] = useState(new Set<string>()),
    [favorite, star] = useState<string[]>([]),
    [hidden, hide] = useState<string[]>([])
  const [page, go] = useState(1),
    [size, resize] = useState(25),
    [sort, order] = useState<{ key: string; descending: boolean }>()
  const [editor, edit] = useState<Task | "new" | null>(null),
    [title, write] = useState("")
  const trigger = useRef<View>(null)
  const filtered = tasks.filter(
    (t) =>
      (!status.length || status.includes(t.status)) &&
      (!priority.length || priority.includes(t.priority)) &&
      (t.title + " " + t.id).toLowerCase().includes(query.toLowerCase())
  )
  if (sort)
    filtered.sort(
      (a, b) =>
        a[sort.key as keyof Task].localeCompare(b[sort.key as keyof Task]) *
        (sort.descending ? -1 : 1)
    )
  const count = Math.ceil(filtered.length / size),
    current = Math.max(1, Math.min(page, count))
  const pageRows = filtered.slice((current - 1) * size, current * size)
  const reset = () => {
    setStatus([])
    setPriority([])
    search("")
    go(1)
  }
  const changeTask = (id: string, patch: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const create = (newTask: Omit<Task, "id">) => {
    setTasks((prev) => [
      {
        ...newTask,
        id:
          "TASK-" +
          (Math.max(0, ...prev.map((t) => Number(t.id.slice(5)))) + 1),
      },
      ...prev,
    ])
    reset()
    order(undefined)
  }
  function openEditor(task: Task | "new") {
    write(task === "new" ? "" : task.title)
    edit(task)
  }
  function save() {
    if (!editor || !title.trim()) return
    if (editor === "new")
      create({
        title: title.trim(),
        status: "todo",
        priority: "medium",
        label: "feature",
      })
    else changeTask(editor.id, { title: title.trim() })
    edit(null)
  }
  function rowMenu({ id }: V.TableRow) {
    const task = pageRows.find((t) => t.id === id)!
    return (
      <V.DropdownMenu>
        <V.DropdownMenuTrigger
          variant="ghost"
          aria-label={"Actions for " + id}
          style={iconButton}
        >
          <Glyph name="DotsThreeOutline" size={16} />
        </V.DropdownMenuTrigger>
        <V.DropdownMenuContent align="end" width={176}>
          <V.DropdownMenuItem onSelect={() => openEditor(task)}>
            Edit
          </V.DropdownMenuItem>
          <V.DropdownMenuItem onSelect={() => create({ ...task })}>
            Make a copy
          </V.DropdownMenuItem>
          <V.DropdownMenuCheckboxItem
            checked={favorite.includes(id)}
            onCheckedChange={() => star((prev) => toggle(prev, id))}
          >
            Favorite
          </V.DropdownMenuCheckboxItem>
          <V.DropdownMenuSeparator />
          <V.DropdownMenuSub>
            <V.DropdownMenuSubTrigger>Labels</V.DropdownMenuSubTrigger>
            <V.DropdownMenuSubContent>
              <V.DropdownMenuRadioGroup
                value={task.label}
                onValueChange={(label) => changeTask(id, { label })}
              >
                {["bug", "feature", "documentation"].map((value) => (
                  <V.DropdownMenuRadioItem key={value} value={value}>
                    {capitalize(value)}
                  </V.DropdownMenuRadioItem>
                ))}
              </V.DropdownMenuRadioGroup>
            </V.DropdownMenuSubContent>
          </V.DropdownMenuSub>
          <V.DropdownMenuSub>
            <V.DropdownMenuSubTrigger>Status</V.DropdownMenuSubTrigger>
            <V.DropdownMenuSubContent>
              <V.DropdownMenuRadioGroup
                value={task.status}
                onValueChange={(status) => changeTask(id, { status })}
              >
                {statuses.map(({ value, label }) => (
                  <V.DropdownMenuRadioItem key={value} value={value}>
                    {label}
                  </V.DropdownMenuRadioItem>
                ))}
              </V.DropdownMenuRadioGroup>
            </V.DropdownMenuSubContent>
          </V.DropdownMenuSub>
          <V.DropdownMenuSeparator />
          <V.DropdownMenuItem
            variant="destructive"
            onSelect={() => {
              setTasks((prev) => prev.filter((t) => t.id !== id))
              select((prev) => {
                const next = new Set(prev)
                next.delete(id)
                return next
              })
            }}
          >
            Delete
            <V.DropdownMenuShortcut>⌘⌫</V.DropdownMenuShortcut>
          </V.DropdownMenuItem>
        </V.DropdownMenuContent>
      </V.DropdownMenu>
    )
  }
  const compact = width > 0 && width < 720
  return (
    <View
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ gap: compact ? 24 : 32, padding: compact ? 16 : 32 }}
    >
      <View style={{ ...row, justifyContent: "space-between" }}>
        <View style={{ gap: 4, flex: 1 }}>
          <V.Text
            accessibilityRole="header"
            testID="page-title"
            type="panel-title"
            style={{ fontSize: 24, lineHeight: 32, fontWeight: "600" }}
          >
            Welcome back!
          </V.Text>
          <V.Text style={{ color: p["muted-foreground"] }}>
            Here's a list of your tasks for this month.
          </V.Text>
        </View>
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            aria-label="Account menu"
            style={{ paddingHorizontal: 0, paddingVertical: 0 }}
          >
            {
              <V.Avatar size={36}>
                <V.AvatarImage
                  src={require("../demos/assets/tasks-avatar.png")}
                  alt="shadcn"
                />
                <V.AvatarFallback>CN</V.AvatarFallback>
              </V.Avatar>
            }
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent align="end" width={224}>
            <V.DropdownMenuLabel>shadcn · m@example.com</V.DropdownMenuLabel>
            {["Profile", "Billing", "Settings", "New Team", "Log out"].map(
              (label) => (
                <V.DropdownMenuItem key={label}>{label}</V.DropdownMenuItem>
              )
            )}
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      </View>
      <View style={{ gap: 16 }}>
        <View
          style={{ ...row, flexWrap: "wrap", justifyContent: "space-between" }}
        >
          <View style={{ ...row, flexWrap: "wrap", flexGrow: 1 }}>
            <View style={{ width: compact ? 150 : 250 }}>
              <V.InputGroup style={{ minHeight: 32, paddingHorizontal: 12 }}>
                <V.InputGroupInput
                  aria-label="Filter tasks"
                  placeholder="Filter tasks..."
                  value={query}
                  onChangeText={(v) => {
                    search(v)
                    go(1)
                  }}
                />
              </V.InputGroup>
            </View>
            <Facet
              label="Status"
              options={statuses}
              selected={status}
              change={(v) => {
                setStatus(v)
                go(1)
              }}
            />
            <Facet
              label="Priority"
              options={priorities}
              selected={priority}
              change={(v) => {
                setPriority(v)
                go(1)
              }}
            />
            {!!(status.length || priority.length || query) && (
              <V.Button size="sm" variant="ghost" onClick={reset}>
                Reset
                <Glyph name="X" size={14} />
              </V.Button>
            )}
          </View>
          <View style={row}>
            <V.DropdownMenu>
              <V.DropdownMenuTrigger
                aria-label="View"
                style={{
                  minHeight: 32,
                  paddingVertical: 0,
                  paddingHorizontal: 10,
                }}
              >
                {
                  <>
                    <Glyph name="Gear" size={16} />
                    <V.Text type="label">View</V.Text>
                  </>
                }
              </V.DropdownMenuTrigger>
              <V.DropdownMenuContent align="end">
                <V.DropdownMenuLabel>Toggle columns</V.DropdownMenuLabel>
                {columns.slice(1).map((c) => (
                  <V.DropdownMenuCheckboxItem
                    key={c.key}
                    checked={!hidden.includes(c.key)}
                    onCheckedChange={() => hide((prev) => toggle(prev, c.key))}
                  >
                    {c.label}
                  </V.DropdownMenuCheckboxItem>
                ))}
              </V.DropdownMenuContent>
            </V.DropdownMenu>
            <V.Button ref={trigger} size="sm" onClick={() => openEditor("new")}>
              Add Task
            </V.Button>
          </View>
        </View>
        <View
          style={{
            borderRadius: radii.md,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: p.border,
          }}
        >
          <V.Table
            columns={columns.filter((c) => !hidden.includes(c.key))}
            rows={pageRows.map((t) => ({ id: t.id, cells: t }))}
            renderRowActions={rowMenu}
            sort={sort}
            onSort={(key) => {
              order({ key, descending: sort?.key === key && !sort.descending })
              go(1)
            }}
            selection={{
              ids: selected,
              change: (ids, yes) =>
                select((prev) => {
                  const next = new Set(prev)
                  for (const id of ids) {
                    if (yes) next.add(id)
                    else next.delete(id)
                  }
                  return next
                }),
            }}
          />
          {!filtered.length && (
            <View
              style={{
                height: 96,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <V.Text type="body-sm">No results.</V.Text>
            </View>
          )}
        </View>
        <View
          style={{
            ...row,
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            paddingHorizontal: 8,
          }}
        >
          <V.Text type="body-sm" style={{ color: p["muted-foreground"] }}>
            {filtered.filter((t) => selected.has(t.id)).length} of{" "}
            {filtered.length} row(s) selected.
          </V.Text>
          <View style={{ ...row, flexWrap: "wrap", gap: compact ? 12 : 22 }}>
            <View style={row}>
              <V.Text type="label">Rows per page</V.Text>
              <View style={{ width: 70 }}>
                <V.Select
                  value={String(size)}
                  onValueChange={(v) => {
                    resize(Number(v))
                    go(1)
                  }}
                >
                  <V.SelectTrigger aria-label="Rows per page">
                    <V.SelectValue />
                  </V.SelectTrigger>
                  <V.SelectContent>
                    {[10, 20, 25, 30, 40, 50]
                      .map((n) => ({
                        value: String(n),
                        label: String(n),
                      }))
                      .map((option) => (
                        <V.SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </V.SelectItem>
                      ))}
                  </V.SelectContent>
                </V.Select>
              </View>
            </View>
            <V.Text type="label">
              {count ? "Page " + current + " of " + count : "No pages"}
            </V.Text>
            <View style={row}>
              {[
                ["first", "CaretDoubleLeft", 1],
                ["previous", "CaretLeft", current - 1],
                ["next", "CaretRight", current + 1],
                ["last", "CaretDoubleRight", count],
              ].map(
                ([name, icon, target]) =>
                  (!compact || name === "previous" || name === "next") && (
                    <V.Action
                      key={name}
                      framed
                      accessibilityLabel={"Go to " + name + " page"}
                      disabled={
                        Number(target) < 1 ||
                        Number(target) > count ||
                        Number(target) === current
                      }
                      onPress={() => go(Number(target))}
                      style={iconButton}
                    >
                      <Glyph name={String(icon)} size={16} />
                    </V.Action>
                  )
              )}
            </View>
          </View>
        </View>
      </View>
      {editor && (
        <V.Overlay
          placement="dialog"
          trapFocus
          returnFocus={trigger}
          onDismiss={() => edit(null)}
        >
          <View style={{ padding: 24, gap: 16 }}>
            <V.Text type="heading" accessibilityRole="header">
              {editor === "new" ? "Add task" : "Edit task"}
            </V.Text>
            {editor === "new" && (
              <V.Text type="body-sm" style={{ color: p["muted-foreground"] }}>
                New tasks start in Todo with medium priority.
              </V.Text>
            )}
            <V.Field>
              <V.FieldLabel>Title</V.FieldLabel>
              <V.Input
                autoFocus
                value={title}
                onValueChange={write}
                onSubmitEditing={save}
              />
            </V.Field>
            <View style={{ ...row, justifyContent: "flex-end" }}>
              <V.Button variant="outline" onClick={() => edit(null)}>
                Cancel
              </V.Button>
              <V.Button disabled={!title.trim()} onClick={save}>
                {editor === "new" ? "Create task" : "Save changes"}
              </V.Button>
            </View>
          </View>
        </V.Overlay>
      )}
    </View>
  )
}
