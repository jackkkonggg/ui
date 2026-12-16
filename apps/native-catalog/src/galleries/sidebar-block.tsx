import React, { useState } from "react"
import {
  Action,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Calendar,
  Checkbox,
  DisclosureCaret,
  DisclosurePanel,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Field,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  OverlayHost,
  Panel,
  SidebarPanel,
  Switch,
  Text,
  motion,
  useMotionValue,
  usePalette,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@jackkkonggg/vega-native"
import { Animated, ScrollView, useWindowDimensions, View } from "react-native"

import { Glyph } from "./glyph"
import { sidebarData } from "./registry.generated"
import {
  IconButton,
  label,
  SidebarNavigationItem,
  type Entry,
} from "./sidebar-navigation"
import { SidebarSettingsDialog } from "./sidebar-settings-dialog"

type Tree = string | readonly Tree[]
type Mail = {
  name: string
  email: string
  subject: string
  date: string
  teaser: string
}
interface Source {
  navMain?: readonly Entry[]
  navSecondary?: readonly Entry[]
  projects?: readonly Entry[]
  nav?: readonly Entry[]
  favorites?: readonly Entry[]
  workspaces?: readonly Entry[]
  teams?: readonly { name: string }[]
  versions?: readonly string[]
  calendars?: readonly { name: string; items: readonly string[] }[]
  mails?: readonly Mail[]
  tree?: readonly Tree[]
  changes?: readonly { file: string; state: string }[]
  pageActions?: readonly (readonly { label: string; icon: string }[])[]
}
const source: Readonly<Record<string, Source>> = sidebarData

function SidebarGroupLabel({
  text,
  visible,
}: {
  text: string
  visible: boolean
}) {
  const p = usePalette()
  const height = useMotionValue(Number(visible), motion.ui, motion.ease, false)
  const opacity = useMotionValue(Number(visible), motion.snap)
  const [size, measure] = useState(16)
  return (
    <Animated.View
      accessible={false}
      accessibilityElementsHidden={!visible}
      style={{
        height: Animated.multiply(height, size),
        opacity,
        overflow: "hidden",
      }}
    >
      <View
        style={{ position: "absolute", left: 0, right: 0 }}
        onLayout={(e) => measure(e.nativeEvent.layout.height)}
      >
        <Text
          accessible={visible}
          type="caption"
          numberOfLines={1}
          style={{ color: p["muted-foreground"], paddingHorizontal: 8 }}
        >
          {text}
        </Text>
      </View>
    </Animated.View>
  )
}

function Files({
  item,
  path = "",
  select,
}: {
  item: Tree
  path?: string
  select: (path: string) => void
}) {
  const name = typeof item === "string" ? item : String(item[0])
  const [open, setOpen] = useState(["components", "ui"].includes(name))
  const folder = typeof item !== "string" && item.length > 1
  const fullPath = path ? path + "/" + name : name
  return (
    <View>
      <Action
        accessibilityLabel={name}
        accessibilityState={folder ? { expanded: open } : undefined}
        style={{
          minHeight: 32,
          paddingVertical: 3,
          paddingHorizontal: 7,
          gap: 6,
        }}
        onPress={() => (folder ? setOpen(!open) : select(fullPath))}
      >
        {folder && (
          <DisclosureCaret open={open} openAngle={90}>
            <Glyph name="CaretRight" size={14} />
          </DisclosureCaret>
        )}
        <Glyph name={folder ? "Folder" : "File"} size={16} />
        <Text accessible={false} type="body-sm" numberOfLines={1}>
          {name}
        </Text>
      </Action>
      {folder && (
        <DisclosurePanel open={open}>
          <View style={{ paddingLeft: 12 }}>
            {item.slice(1).map((child, i) => (
              <Files key={i} item={child} path={fullPath} select={select} />
            ))}
          </View>
        </DisclosurePanel>
      )}
    </View>
  )
}

function Calendars({ groups }: { groups: NonNullable<Source["calendars"]> }) {
  const [date, setDate] = useState<string | null>(() => {
      const now = new Date()
      return (
        now.getFullYear() +
        "-" +
        String(now.getMonth() + 1).padStart(2, "0") +
        "-12"
      )
    }),
    [hidden, setHidden] = useState<string[]>(() =>
      groups.flatMap((group) => group.items.slice(2))
    ),
    [opened, setOpened] = useState<string[]>(() =>
      groups.length ? [groups[0].name] : []
    ),
    [added, add] = useState<string[]>([]),
    [draft, setDraft] = useState<string | null>(null)
  const p = usePalette()
  function createCalendar() {
    const name = draft?.trim()
    if (
      !name ||
      groups.some((g) => g.items.includes(name)) ||
      added.includes(name)
    )
      return
    add((prev) => [...prev, name])
    setOpened((prev) => Array.from(new Set([...prev, groups[0].name])))
    setDraft(null)
  }
  return (
    <View style={{ gap: 8 }}>
      <Calendar captionLayout="dropdown" value={date} onValueChange={setDate} />
      {groups.map((group, index) => (
        <View
          key={group.name}
          style={{
            borderTopWidth: 1,
            borderColor: p.border,
            paddingTop: 8,
            gap: 4,
          }}
        >
          <Action
            accessibilityLabel={group.name}
            accessibilityState={{ expanded: opened.includes(group.name) }}
            onPress={() =>
              setOpened((prev) =>
                prev.includes(group.name)
                  ? prev.filter((item) => item !== group.name)
                  : [...prev, group.name]
              )
            }
            style={{ justifyContent: "space-between", paddingHorizontal: 4 }}
          >
            <Text accessible={false} type="label">
              {group.name}
            </Text>
            <DisclosureCaret open={opened.includes(group.name)} openAngle={90}>
              <Glyph name="CaretRight" size={14} />
            </DisclosureCaret>
          </Action>
          <DisclosurePanel open={opened.includes(group.name)}>
            <View style={{ gap: 4 }}>
              {[...group.items, ...(index === 0 ? added : [])].map((name) => (
                <Field key={name} orientation="horizontal">
                  <Checkbox
                    checked={!hidden.includes(name)}
                    style={{ minHeight: 32, paddingHorizontal: 4 }}
                    onCheckedChange={(checked) =>
                      setHidden((prev) =>
                        checked
                          ? prev.filter((v) => v !== name)
                          : [...prev, name]
                      )
                    }
                  />
                  <FieldLabel>{name}</FieldLabel>
                </Field>
              ))}
            </View>
          </DisclosurePanel>
        </View>
      ))}
      {draft === null ? (
        <Action
          accessibilityLabel="New Calendar"
          onPress={() => setDraft("")}
          style={{ borderTopWidth: 1, borderTopColor: p.border }}
        >
          <Glyph name="Plus" size={16} />
          <Text type="label">New Calendar</Text>
        </Action>
      ) : (
        <View style={{ gap: 6 }}>
          <Field>
            <FieldLabel>Calendar name</FieldLabel>
            <Input
              autoFocus
              value={draft}
              onValueChange={setDraft}
              onSubmitEditing={createCalendar}
            />
          </Field>
          <View style={{ flexDirection: "row", gap: 4 }}>
            <Button size="sm" variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={
                !draft.trim() ||
                groups.some((g) => g.items.includes(draft.trim())) ||
                added.includes(draft.trim())
              }
              onClick={createCalendar}
            >
              Add
            </Button>
          </View>
        </View>
      )}
    </View>
  )
}

function OptIn() {
  const p = usePalette()
  const [email, setEmail] = useState(""),
    [sent, setSent] = useState(false),
    [attempt, setAttempt] = useState(false)
  const valid = /^\S+@\S+\.\S+$/.test(email.trim())
  return (
    <Panel style={{ padding: 16, gap: 8 }}>
      <Text type="label-strong">Subscribe to our newsletter</Text>
      <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
        Opt-in to receive updates and news about the sidebar.
      </Text>
      <Field>
        <Input
          aria-label="Email"
          placeholder="Email"
          keyboardType="email-address"
          value={email}
          autoCapitalize="none"
          onValueChange={(v) => {
            setEmail(v)
            setSent(false)
            setAttempt(false)
          }}
        />
        <FieldError>
          {attempt && !valid ? "Enter a valid email." : undefined}
        </FieldError>
      </Field>
      <Button
        onClick={() => {
          setAttempt(true)
          setSent(valid)
        }}
      >
        Subscribe
      </Button>
      {sent && (
        <Text type="caption">
          Subscription request preview for {email.trim()}
        </Text>
      )}
    </Panel>
  )
}

export function SidebarBlock({ slug }: { slug: string }) {
  const p = usePalette()
  const [width, setWidth] = useState(0)
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        width: "100%",
        minWidth: 0,
        minHeight: 320,
        gap: 10,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      {slug === "sidebar-13" ? (
        <SidebarSettingsDialog entries={source[slug].nav ?? []} width={width} />
      ) : (
        <SidebarLayout slug={slug} width={width} />
      )}
    </View>
  )
}

function SidebarLayout({ slug, width }: { slug: string; width: number }) {
  const p = usePalette(),
    d = source[slug],
    number = Number(slug.slice(-2))
  const [favorite, setFavorite] = useState(false)
  const [expanded, setExpanded] = useState(true),
    [selected, select] = useState(
      number === 9
        ? "Inbox"
        : number === 11
          ? "button.tsx"
          : number === 12
            ? "October 2024"
            : number === 10 || number === 15
              ? "Project Management & Task Tracking"
              : "Data Fetching"
    )
  const [query, setQuery] = useState(""),
    [mail, setMail] = useState<Mail>(),
    [unread, setUnread] = useState(false)
  const [team, setTeam] = useState(d.teams?.[0]?.name ?? ""),
    [version, setVersion] = useState(d.versions?.[0] ?? "")
  const [closed, setClosed] = useState<string[]>(
    number === 5
      ? (d.navMain ?? []).filter((_, index) => index !== 1).map(label)
      : [7, 8, 16].includes(number)
        ? (d.navMain ?? []).filter((item) => !item.isActive).map(label)
        : []
  )
  const [showRight, setShowRight] = useState(false)
  const [visibleRight, setVisibleRight] = useState(true)
  const { height: windowHeight } = useWindowDimensions()
  const previewHeight = Math.max(480, Math.min(800, windowHeight - 96))
  const wide = width >= 540
  const twoSidebars = number === 15 && width >= 630
  const rail = number === 7 && !expanded
  const name = (value: string) => {
    select(value)
    setMail(undefined)
  }
  const search = (
    <InputGroup>
      <InputGroupInput
        aria-label="Search navigation"
        placeholder="Search the docs..."
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <InputGroupAddon>
        {
          <Glyph
            name="MagnifyingGlass"
            size={14}
            color={p["muted-foreground"]}
          />
        }
      </InputGroupAddon>
    </InputGroup>
  )
  const toggleGroup = (title: string) =>
    setClosed(
      closed.includes(title)
        ? closed.filter((n) => n !== title)
        : [...closed, title]
    )
  const inQuery = (text: string) =>
    text.toLowerCase().includes(query.trim().toLowerCase())
  const navRows = (entries: readonly Entry[] = []) =>
    entries.map((entry) => {
      const title = label(entry),
        children = entry.items ?? entry.pages ?? []
      const matching = children.filter(
        (c) => inQuery(label(c)) || inQuery(title)
      )
      if (!inQuery(title) && !matching.length) return null
      if (rail) {
        return (
          <IconButton
            key={title}
            title={title}
            icon={entry.icon ?? "Notebook"}
            onPress={() => {
              name(title)
              setExpanded(true)
            }}
          />
        )
      }
      if (number === 6 && children.length)
        return (
          <DropdownMenu key={title}>
            <DropdownMenuTrigger
              aria-label={title}
              style={{
                alignSelf: "stretch",
                minHeight: 32,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              {
                <>
                  <Text
                    type="body-sm"
                    accessible={false}
                    numberOfLines={1}
                    style={{ flex: 1 }}
                  >
                    {title}
                  </Text>
                  <Glyph name="DotsThreeOutline" size={16} />
                </>
              }
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side={wide ? "right" : "bottom"}
              align={wide ? "start" : "end"}
            >
              {matching.map((child) => (
                <DropdownMenuItem
                  key={label(child)}
                  onSelect={() => name(label(child))}
                >
                  {label(child)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      const canToggle =
        [2, 5, 7, 8, 10, 15, 16].includes(number) && children.length > 0
      return (
        <SidebarNavigationItem
          key={title}
          entry={entry}
          items={matching}
          selected={selected}
          select={name}
          subdued={number === 1}
          expanded={!closed.includes(title) || !!query}
          onToggle={canToggle ? () => toggleGroup(title) : undefined}
        />
      )
    })
  const groups = (heading: string, items?: readonly Entry[]) =>
    items?.length ? (
      <View style={{ gap: 5 }}>
        {!!heading && <SidebarGroupLabel text={heading} visible={!rail} />}
        {navRows(items)}
      </View>
    ) : null
  const user = (
    <View
      style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 6 }}
    >
      <Avatar>
        <AvatarImage src={require("../demos/assets/shadcn.jpg")} alt="shadcn" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      <View style={{ gap: 1 }}>
        <Text type="label-strong">shadcn</Text>
        <Text type="caption" style={{ color: p["muted-foreground"] }}>
          m@example.com
        </Text>
      </View>
    </View>
  )
  const links = number !== 9 && (
    <View style={{ gap: 10 }}>
      {!rail &&
        (number <= 6 || number === 8 || d.teams) &&
        (() => {
          const heading = number <= 6 ? "Documentation" : team || "Acme Inc"
          const subtitle =
            number <= 6 ? "v" + (version || "1.0.0") : "Enterprise"
          const element = (
            <>
              <View
                style={{
                  backgroundColor: p.primary,
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Glyph
                  name={number === 8 ? "Command" : "Rows"}
                  size={16}
                  color={p["primary-foreground"]}
                />
              </View>
              <View style={{ flex: 1, gap: 0 }}>
                <Text type="label-strong">{heading}</Text>
                <Text type="caption">{subtitle}</Text>
              </View>
            </>
          )
          if (d.versions || d.teams)
            return (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={d.versions ? "Version" : "Workspace"}
                  style={{
                    alignSelf: "stretch",
                    paddingHorizontal: 4,
                    gap: 8,
                  }}
                >
                  {
                    <>
                      {element}
                      <Glyph name="CaretDown" size={13} />
                    </>
                  }
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {d.versions
                    ? d.versions.map((v) => (
                        <DropdownMenuCheckboxItem
                          key={v}
                          checked={v === version}
                          onCheckedChange={() => setVersion(v)}
                        >
                          {"v" + v}
                        </DropdownMenuCheckboxItem>
                      ))
                    : (d.teams ?? []).map((t) => (
                        <DropdownMenuCheckboxItem
                          key={t.name}
                          checked={t.name === team}
                          onCheckedChange={() => setTeam(t.name)}
                        >
                          {t.name}
                        </DropdownMenuCheckboxItem>
                      ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )
          return (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                padding: 4,
              }}
            >
              {element}
            </View>
          )
        })()}
      {[1, 2, 5].includes(number) && search}
      {number === 11 || number === 12
        ? null
        : number <= 6
          ? navRows(d.navMain ?? [])
          : groups(
              [7, 8, 16].includes(number) ? "Platform" : "",
              d.navMain ?? d.nav
            )}
      {groups("Projects", d.projects)}
      {groups("Favorites", d.favorites)}
      {groups("Workspaces", d.workspaces)}
      {groups("More", d.navSecondary)}
      {number === 6 && !wide && <OptIn />}
      {number === 11 && (
        <>
          <Text
            type="caption"
            style={{ paddingHorizontal: 8, color: p["muted-foreground"] }}
          >
            Changes
          </Text>
          {d.changes?.map((c) => (
            <Action
              key={c.file}
              accessibilityLabel={c.file + ", " + c.state}
              style={{
                minHeight: 32,
                paddingVertical: 3,
                paddingHorizontal: 7,
                gap: 8,
              }}
              onPress={() => select(c.file)}
            >
              <Glyph name="File" size={16} />
              <Text
                accessible={false}
                type="body-sm"
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {c.file}
              </Text>
              <Text accessible={false} type="caption">
                {c.state}
              </Text>
            </Action>
          ))}
          <Text
            type="caption"
            style={{ paddingHorizontal: 8, color: p["muted-foreground"] }}
          >
            Files
          </Text>
          {d.tree?.map((entry, i) => (
            <Files key={i} item={entry} select={select} />
          ))}
        </>
      )}
      {d.calendars && number === 12 && (
        <>
          {user}
          <Calendars groups={d.calendars} />
        </>
      )}
      {[7, 8, 16].includes(number) && !rail && user}
    </View>
  )
  const mailPane = number === 9 && (
    <View style={{ flexDirection: "row", flex: 1 }}>
      <View
        style={{
          width: 48,
          gap: 4,
          padding: 4,
          borderRightWidth: 1,
          borderColor: p.border,
        }}
      >
        <View
          style={{ height: 36, alignItems: "center", justifyContent: "center" }}
        >
          <Glyph name="Rows" size={20} />
        </View>
        {d.navMain?.map((item) => (
          <IconButton
            key={label(item)}
            title={label(item)}
            icon={item.icon ?? "File"}
            onPress={() => name(label(item))}
          />
        ))}
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 8, padding: 8 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text type="body-strong">{selected}</Text>
          <Field orientation="horizontal">
            <Switch checked={unread} onCheckedChange={setUnread} />
            <FieldLabel>Unreads</FieldLabel>
          </Field>
        </View>
        <InputGroup>
          <InputGroupInput
            aria-label="Search mail"
            placeholder="Type to search..."
            value={query}
            onChangeText={setQuery}
          />
        </InputGroup>
        {selected === "Inbox" ? (
          (d.mails ?? [])
            .filter(
              (m, i) =>
                (!unread || i % 2 === 0) && inQuery(m.name + " " + m.subject)
            )
            .map((m) => (
              <Action
                key={m.email}
                accessibilityLabel={m.subject}
                onPress={() => setMail(m)}
                style={{
                  alignItems: "stretch",
                  flexDirection: "column",
                  gap: 3,
                  padding: 8,
                  borderTopWidth: 1,
                  borderColor: p.border,
                  borderRadius: 0,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    justifyContent: "space-between",
                  }}
                >
                  <Text accessible={false} type="label-strong">
                    {m.name}
                  </Text>
                  <Text accessible={false} type="caption">
                    {m.date}
                  </Text>
                </View>
                <Text accessible={false} type="body-sm" numberOfLines={1}>
                  {m.subject}
                </Text>
                <Text
                  accessible={false}
                  type="caption"
                  numberOfLines={2}
                  style={{ color: p["muted-foreground"] }}
                >
                  {m.teaser}
                </Text>
              </Action>
            ))
        ) : (
          <Text type="caption">No messages in this folder.</Text>
        )}
      </View>
    </View>
  )
  const inset = [4, 8].includes(number) ? 8 : 0
  const bodyWidth = Math.max(0, width - 2 - inset * 2)
  const gap = number === 4 ? 8 : 0
  const rightWidth = twoSidebars
    ? Math.min(256, Math.floor(bodyWidth * 0.3))
    : 0
  const targetWidth = number === 9 ? 348 : number === 4 ? 288 : 256
  const sidebarWidth = wide
    ? Math.min(targetWidth, Math.floor(bodyWidth * (twoSidebars ? 0.25 : 0.45)))
    : bodyWidth
  const navigation = (
    <View
      style={{
        width: "100%",
        height: wide ? previewHeight : 250,
        flexGrow: 0,
        flexShrink: 0,
        backgroundColor: p.sidebar,
        borderColor: p.border,
        borderRightWidth: wide && !inset ? 1 : 0,
        borderRadius: number === 4 ? 8 : 0,
        overflow: "hidden",
      }}
    >
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        style={{ width: "100%", flex: 1 }}
        contentContainerStyle={{ padding: number === 9 ? 0 : rail ? 4 : 10 }}
      >
        {mailPane || links}
      </ScrollView>
      {number === 6 && wide && (
        <View style={{ padding: 12 }}>
          <OptIn />
        </View>
      )}
    </View>
  )
  const navPanel = wide ? (
    <SidebarPanel
      open={expanded}
      width={sidebarWidth + gap}
      collapsedWidth={number === 7 ? 56 : 0}
      side={number === 14 ? "end" : "start"}
    >
      <View style={{ marginEnd: gap }}>{navigation}</View>
    </SidebarPanel>
  ) : (
    <DisclosurePanel open={expanded}>{navigation}</DisclosurePanel>
  )
  const bread = (
    <View
      style={{
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderColor: p.border,
        borderBottomWidth: 1,
        paddingHorizontal: 10,
      }}
    >
      <Action
        testID="sidebar-toggle"
        accessibilityLabel={expanded ? "Collapse sidebar" : "Expand sidebar"}
        onPress={() => setExpanded(!expanded)}
        style={{ paddingHorizontal: 4 }}
      >
        <Glyph name="Sidebar" size={16} />
      </Action>
      <View style={{ width: 1, height: 16, backgroundColor: p.border }} />
      {wide && ![10, 12, 15].includes(number) && (
        <>
          <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
            {number === 9
              ? "All Inboxes"
              : number === 11
                ? "components   ›   ui"
                : "Build Your Application"}
          </Text>
          <Glyph name="CaretRight" size={12} />
        </>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} type="body-sm">
          {mail?.subject ?? selected}
        </Text>
      </View>
      {number === 16 && (
        <View style={{ width: wide ? 195 : 120 }}>
          <InputGroup>
            <InputGroupInput
              aria-label="Search navigation"
              placeholder="Type to search..."
              value={query}
              onChangeText={setQuery}
            />
            <InputGroupAddon>
              <Glyph name="MagnifyingGlass" size={14} />
            </InputGroupAddon>
          </InputGroup>
        </View>
      )}
      {number === 10 && (
        <>
          {wide && (
            <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
              Edit Oct 08
            </Text>
          )}
          <Action
            accessibilityLabel="Favorite page"
            accessibilityState={{ selected: favorite }}
            active={favorite}
            onPress={() => setFavorite(!favorite)}
            style={{
              minHeight: 28,
              width: 28,
              paddingHorizontal: 0,
              paddingVertical: 0,
              justifyContent: "center",
            }}
          >
            <Glyph name="Star" size={16} />
          </Action>
          <DropdownMenu defaultOpen={wide}>
            <DropdownMenuTrigger
              aria-label="Page actions"
              style={{
                width: 28,
                minHeight: 28,
                paddingHorizontal: 0,
                paddingVertical: 0,
                justifyContent: "center",
              }}
            >
              <Glyph name="DotsThreeOutline" size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(d.pageActions ?? []).map((items, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <DropdownMenuSeparator />}
                  {items.map((item) => (
                    <DropdownMenuItem key={item.label}>
                      <Glyph name={item.icon} size={16} />
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
      {number === 15 && (
        <IconButton
          title={
            (wide ? visibleRight : showRight)
              ? "Hide calendars"
              : "Show calendars"
          }
          icon="Calendar"
          onPress={() =>
            wide ? setVisibleRight(!visibleRight) : setShowRight(!showRight)
          }
        />
      )}
    </View>
  )
  const details = (
    <View
      style={{
        width: wide ? undefined : bodyWidth,
        flexGrow: wide ? 1 : 0,
        flexBasis: wide ? 0 : undefined,
        flexShrink: 1,
        minWidth: 0,
        gap: 10,
        backgroundColor: p.background,
        borderRadius: number === 8 ? 8 : 0,
        overflow: "hidden",
      }}
    >
      {number !== 16 && bread}
      {number === 9 && mail ? (
        <View style={{ padding: 16, gap: 8 }}>
          <Text type="label-strong">{mail.name}</Text>
          <Text type="caption">
            {mail.email} · {mail.date}
          </Text>
          <Text>{mail.teaser}</Text>
          <Button onClick={() => setMail(undefined)}>Back to messages</Button>
        </View>
      ) : (
        <>
          <PreviewSkeleton number={number} wide={wide} height={previewHeight} />
        </>
      )}
    </View>
  )
  const calendarSidebar = number === 15 && d.calendars && (
    <ScrollView
      nestedScrollEnabled
      style={{
        maxHeight: twoSidebars ? previewHeight : 410,
        width: twoSidebars ? rightWidth : bodyWidth,
        flexGrow: 0,
        flexShrink: 0,
        backgroundColor: p.sidebar,
        borderColor: p.border,
        borderWidth: 1,
        borderRadius: 4,
      }}
      contentContainerStyle={{ padding: 8 }}
    >
      {user}
      <Calendars groups={d.calendars} />
    </ScrollView>
  )
  const content = (
    <View
      style={{
        gap: 10,
        padding: inset,
        backgroundColor: number === 8 ? p.sidebar : p.background,
      }}
    >
      <View
        style={{
          width: bodyWidth,
          flexDirection: wide
            ? number === 14
              ? "row-reverse"
              : "row"
            : "column",
          gap: 0,
        }}
      >
        {navPanel}
        {details}
        {twoSidebars && (
          <SidebarPanel side="end" open={visibleRight} width={rightWidth}>
            {calendarSidebar}
          </SidebarPanel>
        )}
      </View>
      {!twoSidebars && calendarSidebar && (
        <DisclosurePanel open={wide ? visibleRight : showRight}>
          {calendarSidebar}
        </DisclosurePanel>
      )}
    </View>
  )
  if (width <= 0) return null
  if (number === 10 && wide)
    return (
      <View style={{ height: previewHeight, width: "100%" }}>
        <OverlayHost>{content}</OverlayHost>
      </View>
    )
  if (number === 16)
    return (
      <ScrollView
        nestedScrollEnabled
        stickyHeaderIndices={[0]}
        style={{ maxHeight: 500 }}
      >
        <View style={{ backgroundColor: p.background }}>{bread}</View>
        <View
          style={{
            width: bodyWidth,
            flexDirection: wide ? "row" : "column",
            gap: 0,
            paddingTop: 8,
          }}
        >
          {navPanel}
          {details}
        </View>
      </ScrollView>
    )
  return content
}

function PreviewSkeleton({
  number,
  wide,
  height,
}: {
  number: number
  wide: boolean
  height: number
}) {
  const p = usePalette()
  const gap = 16
  const block = { backgroundColor: p.muted, opacity: 0.5, borderRadius: 8 }
  if (number === 12) {
    const columns = wide ? 5 : 2
    return (
      <View style={{ paddingHorizontal: 16, paddingVertical: 8, gap }}>
        {Array.from({ length: 20 / columns }, (_, i) => (
          <View key={i} style={{ flexDirection: "row", gap }}>
            {Array.from({ length: columns }, (_, j) => (
              <View key={j} style={[block, { flex: 1, aspectRatio: 1 }]} />
            ))}
          </View>
        ))}
      </View>
    )
  }
  if ([2, 9].includes(number))
    return (
      <ScrollView
        style={{ maxHeight: height - 60 }}
        contentContainerStyle={{ gap, paddingHorizontal: 16 }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <View key={i} style={[block, { height: 48 }]} />
        ))}
      </ScrollView>
    )
  if ([10, 15].includes(number))
    return (
      <View
        style={{
          padding: 16,
          gap,
          paddingTop: 28,
          width: "100%",
          maxWidth: 768,
          alignSelf: "center",
        }}
      >
        <View style={[block, { height: 96 }]} />
        <View style={[block, { height: 340 }]} />
      </View>
    )
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingBottom: 16,
        minHeight: height - 50,
        gap,
      }}
    >
      <View style={{ flexDirection: wide ? "row" : "column", gap }}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              block,
              wide ? { flex: 1, aspectRatio: 16 / 9 } : { height: 76 },
            ]}
          />
        ))}
      </View>
      <View style={[block, { flexGrow: 1, minHeight: 240 }]} />
    </View>
  )
}
