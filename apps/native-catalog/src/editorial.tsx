import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { StyleSheet, View } from "react-native"

import fixtures from "./example-fixtures.json"
import { exportText } from "./galleries/export-text"
import { Glyph } from "./galleries/glyph"

const previews = [
  "Audience analytics",
  "Article directory",
  "Empty directory",
  "Edit article",
  "Media library",
  "Media table",
] as const
type Preview = (typeof previews)[number]
type Article = (typeof fixtures.articles)[number]
const traffic = fixtures.traffic.map(({ date, views, unique }) => ({
  label: new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z")),
  values: { views, unique },
}))
const ranges = [
  {
    value: "last-7-days",
    label: "Last 7 days",
    start: "2025-10-15",
    end: "2025-10-21",
  },
  {
    value: "last-30-days",
    label: "Last 30 days",
    start: "2025-09-22",
    end: "2025-10-21",
  },
  {
    value: "this-month",
    label: "This month",
    start: "2025-10-01",
    end: "2025-10-31",
  },
  {
    value: "last-month",
    label: "Last month",
    start: "2025-09-01",
    end: "2025-09-30",
  },
]
function Analytics() {
  const p = V.usePalette(),
    [range, pick] = useState("last-30-days"),
    [notice, tell] = useState(""),
    [wide, resize] = useState(false)
  const selected = ranges.find((item) => item.value === range)!
  async function exportReport() {
    const lines = fixtures.topEditorials
      .filter(
        (row) =>
          row.published >= selected.start && row.published <= selected.end
      )
      .map((row) => [
        row.published,
        row.title,
        row.author,
        row.views,
        Math.floor(row.seconds / 60) +
          ":" +
          String(row.seconds % 60).padStart(2, "0"),
        row.shares,
      ])
    const csv = [
      ["Published", "Title", "Author", "Page views", "Read time", "Shares"],
      ...lines,
    ]
      .map((row) =>
        row
          .map((cell) => '"' + String(cell).replaceAll('"', '""') + '"')
          .join(",")
      )
      .join("\r\n")
    try {
      await exportText(
        csv,
        "editorial-report-" + selected.start + "-to-" + selected.end + ".csv"
      )
      tell("")
    } catch {
      tell("Couldn’t export the report. Try again.")
    }
  }
  return (
    <View
      onLayout={(event) => resize(event.nativeEvent.layout.width >= 675)}
      style={{
        borderColor: p.border,
        borderWidth: 1,
        backgroundColor: p.muted,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 16,
          justifyContent: "space-between",
          padding: wide ? 24 : 16,
          borderColor: p.border,
          borderBottomWidth: 1,
        }}
      >
        <View style={{ gap: 4, flexGrow: 1 }}>
          <V.Text
            type="panel-title"
            style={{
              textTransform: "uppercase",
              fontWeight: "500",
              letterSpacing: 0.8,
              fontSize: wide ? 34 : 26,
              lineHeight: wide ? 42 : 34,
            }}
          >
            Audience analytics
          </V.Text>
          <V.Text
            type="label"
            style={{
              textTransform: "uppercase",
              letterSpacing: 0.8,
              color: p["muted-foreground"],
            }}
          >
            Editorial performance dashboard
          </V.Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <View style={{ width: 142 }}>
            <V.Select value={range} onValueChange={pick}>
              <V.SelectTrigger aria-label="Report date range">
                <V.SelectValue />
              </V.SelectTrigger>
              <V.SelectContent>
                {ranges.map((option) => (
                  <V.SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </V.SelectItem>
                ))}
              </V.SelectContent>
            </V.Select>
          </View>
          <V.Button onClick={exportReport}>Export Report</V.Button>
        </View>
      </View>
      {Boolean(notice) && (
        <V.Text
          accessibilityLiveRegion="polite"
          type="body-sm"
          style={{ margin: 16 }}
        >
          {notice}
        </V.Text>
      )}
      <View style={{ gap: wide ? 24 : 16, padding: wide ? 24 : 16 }}>
        <View style={[s.cards, { gap: wide ? 16 : 10 }]}>
          {fixtures.metrics.map((metric) => (
            <V.Panel
              key={metric.label}
              style={{
                flex: wide ? 1 : undefined,
                flexGrow: 1,
                flexBasis: wide ? 0 : 120,
                minWidth: 0,
                padding: wide ? 16 : 12,
                gap: 8,
              }}
            >
              <V.Text
                type="caption"
                style={{
                  textTransform: "uppercase",
                  color: p["muted-foreground"],
                }}
              >
                {metric.label}
              </V.Text>
              <V.Text
                type="panel-title"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={{
                  fontSize: wide ? 42 : 32,
                  lineHeight: wide ? 50 : 40,
                  letterSpacing: -1.3,
                }}
              >
                {metric.value}
              </V.Text>
              <View style={s.inline}>
                <Glyph
                  name={metric.trend === "up" ? "TrendUp" : "TrendDown"}
                  size={11}
                  color={p["muted-foreground"]}
                />
                <V.Text type="caption">
                  {metric.comparison}{" "}
                  <V.Text
                    type="caption"
                    style={{ color: p["muted-foreground"] }}
                  >
                    {metric.change}
                  </V.Text>
                </V.Text>
              </View>
            </V.Panel>
          ))}
        </View>
        <View style={s.columns}>
          <V.Panel style={s.major}>
            <V.Text type="heading">Traffic Overview</V.Text>
            <V.Text type="caption">
              Traffic for the last 30 days has increased by 12.4% compared to
              the previous period.
            </V.Text>
            <V.Chart
              label="Editorial traffic"
              kind="line"
              variant="linear"
              height={328}
              data={traffic}
              series={[
                { key: "views", label: "Views" },
                { key: "unique", label: "Unique" },
              ]}
            />
          </V.Panel>
          <V.Panel style={s.minor}>
            <V.Text type="heading">Demographics</V.Text>
            <V.Text type="caption">Reader Profile</V.Text>
            {fixtures.demographics.map((row) => (
              <View key={row.age} style={{ gap: 6 }}>
                <View style={s.between}>
                  <V.Text type="body-sm">{row.age}</V.Text>
                  <V.Text type="metadata">{row.percentage}%</V.Text>
                </View>
                <V.Progress aria-label={row.age} value={row.percentage} />
              </View>
            ))}
          </V.Panel>
        </View>
        <V.Panel>
          <V.Text type="heading">Top editorial</V.Text>
          <V.DataTable
            columns={[
              { key: "title", label: "Article", width: 220 },
              { key: "author", label: "Author", width: 100 },
              { key: "views", label: "Views", width: 70 },
              { key: "shares", label: "Shares", width: 60 },
            ]}
            rows={fixtures.topEditorials.map((item) => ({
              id: item.title,
              cells: item,
            }))}
          />
        </V.Panel>
      </View>
    </View>
  )
}

function ArticleDirectory({
  articles,
  edit,
}: {
  articles: Article[]
  edit: (i: number) => void
}) {
  const p = V.usePalette(),
    [query, filter] = useState("")
  const visible = articles
    .map((article, index) => ({ article, index }))
    .filter(({ article }) =>
      [article.title, article.author, article.issue, article.statusLabel].some(
        (value) => value.toLowerCase().includes(query.toLowerCase())
      )
    )
  return (
    <V.Panel>
      <V.Field>
        <V.FieldLabel>Search articles</V.FieldLabel>
        <V.Input
          autoCorrect={false}
          value={query}
          onValueChange={filter}
          placeholder="Title, author, or issue"
        />
      </V.Field>
      <View>
        {visible.map(({ article, index }) => (
          <View
            key={index}
            style={{ borderTopWidth: 1, borderColor: p.border }}
          >
            <V.Action
              accessibilityLabel={"Edit " + article.title}
              onPress={() => edit(index)}
              style={{ paddingVertical: 12, flexWrap: "wrap" }}
            >
              <View style={{ flexGrow: 1, flexBasis: 230, gap: 4 }}>
                <V.Text accessible={false} type="body-strong">
                  {article.title}
                </V.Text>
                <V.Text
                  accessible={false}
                  type="caption"
                  style={{ color: p["muted-foreground"] }}
                >
                  {article.author} · {article.issue}
                </V.Text>
              </View>
              <View style={{ width: 116, gap: 6 }}>
                <V.Badge>{article.statusLabel}</V.Badge>
                <V.Progress
                  aria-label={article.title + " progress"}
                  value={article.progress}
                />
              </View>
            </V.Action>
          </View>
        ))}
      </View>
      {!visible.length && (
        <V.Empty>
          <V.EmptyHeader>
            <V.EmptyTitle>No matching articles</V.EmptyTitle>
            <V.EmptyDescription>
              Try another title, author, or issue.
            </V.EmptyDescription>
          </V.EmptyHeader>
        </V.Empty>
      )}
    </V.Panel>
  )
}

const firstArticleCopy =
  "As cities continue to expand at an unprecedented rate, the architectural paradigm is shifting from mere expansion to sustainable integration. The concrete jungles of the 20th century are making way for structures that breathe, adapt, and give back to their environments."
type Draft = {
  title: string
  author: string
  issue: string
  body: string
  note: string
  milestones: boolean[]
}
function draftFor(article?: Article): Draft {
  const issue = article?.issue.toLowerCase().replace(" ", "-")
  return {
    title: article?.title ?? "",
    author: article?.author ?? "",
    issue: issue ?? "summer-2024",
    body: article?.title === fixtures.articles[0].title ? firstArticleCopy : "",
    note: "",
    milestones: fixtures.milestones.map((m) => (article ? m.complete : false)),
  }
}
function Editor({
  draft,
  change,
  save,
  notice,
}: {
  draft: Draft
  change: (patch: Partial<Draft>) => void
  save: () => void
  notice: string
}) {
  const count = draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0,
    p = V.usePalette()
  return (
    <>
      <View style={s.columns}>
        <V.Panel style={s.major}>
          <V.Text type="eyebrow">Manuscript</V.Text>
          <V.Field>
            <V.FieldLabel>Article title</V.FieldLabel>
            <V.Input
              value={draft.title}
              onValueChange={(title) => change({ title })}
              placeholder="Untitled article"
            />
          </V.Field>
          <V.Field>
            <V.FieldLabel>Article body</V.FieldLabel>
            <V.Textarea
              value={draft.body}
              onValueChange={(body) => change({ body })}
              style={{ minHeight: 205 }}
            />
          </V.Field>
          <V.Text type="metadata" style={{ color: p["muted-foreground"] }}>
            {count.toLocaleString()} / 2,000 words
          </V.Text>
          <V.Progress aria-label="Word count" value={count} max={2000} />
        </V.Panel>
        <View style={s.minor}>
          <V.Panel>
            <V.Text type="heading">Article details</V.Text>
            <V.Field>
              <V.FieldLabel>Issue</V.FieldLabel>
              <V.Select
                value={draft.issue}
                onValueChange={(issue) => change({ issue })}
              >
                <V.SelectTrigger>
                  <V.SelectValue />
                </V.SelectTrigger>
                <V.SelectContent>
                  {fixtures.issues.map((option) => (
                    <V.SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </V.SelectItem>
                  ))}
                </V.SelectContent>
              </V.Select>
            </V.Field>
            <V.Field>
              <V.FieldLabel>Author</V.FieldLabel>
              <V.Input
                value={draft.author}
                onValueChange={(author) => change({ author })}
              />
            </V.Field>
          </V.Panel>
          <V.Panel>
            <V.Text type="heading">Publication flow</V.Text>
            {fixtures.milestones.map((m, i) => (
              <V.Field key={m.name} orientation="horizontal">
                <V.Checkbox
                  checked={draft.milestones[i]}
                  onCheckedChange={(checked) =>
                    change({
                      milestones: draft.milestones.map((prior, j) =>
                        j === i ? checked : prior
                      ),
                    })
                  }
                />
                <V.FieldLabel>{m.name}</V.FieldLabel>
              </V.Field>
            ))}
            <V.Field>
              <V.FieldLabel>Note for editor</V.FieldLabel>
              <V.Textarea
                value={draft.note}
                onValueChange={(note) => change({ note })}
              />
            </V.Field>
          </V.Panel>
        </View>
      </View>
      <V.ButtonGroup>
        <V.Button disabled={!draft.title.trim()} onClick={save}>
          Save article
        </V.Button>
      </V.ButtonGroup>
      {!!notice && (
        <V.Text accessibilityLiveRegion="polite" type="body-sm">
          {notice}
        </V.Text>
      )}
    </>
  )
}

function MediaLibrary({ table }: { table: boolean }) {
  const [query, filter] = useState(""),
    [type, chooseType] = useState("All"),
    [id, choose] = useState(fixtures.assets[0].id),
    p = V.usePalette()
  const assets = fixtures.assets.filter(
    (a) =>
      (type === "All" || a.type === type) &&
      [a.name, a.uploadedBy, ...a.tags].some((value) =>
        value.toLowerCase().includes(query.toLowerCase())
      )
  )
  const selected = assets.find((a) => a.id === id) ?? assets[0]
  return (
    <>
      <V.Panel>
        <View style={s.columns}>
          <View style={{ flexGrow: 1, flexBasis: 220 }}>
            <V.Field>
              <V.FieldLabel>Search files</V.FieldLabel>
              <V.Input
                placeholder="Files, tags, or metadata"
                value={query}
                onValueChange={filter}
              />
            </V.Field>
          </View>
          <View style={{ flexGrow: 1, flexBasis: 140 }}>
            <V.Field>
              <V.FieldLabel>File type</V.FieldLabel>
              <V.Select value={type} onValueChange={chooseType}>
                <V.SelectTrigger>
                  <V.SelectValue />
                </V.SelectTrigger>
                <V.SelectContent>
                  {["All", "JPEG", "PNG", "WEBP", "MP4", "PDF"]
                    .map((value) => ({
                      value,
                      label: value === "All" ? "All files" : value,
                    }))
                    .map((option) => (
                      <V.SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </V.SelectItem>
                    ))}
                </V.SelectContent>
              </V.Select>
            </V.Field>
          </View>
        </View>
      </V.Panel>
      {!assets.length ? (
        <V.Empty>
          <V.EmptyHeader>
            <V.EmptyTitle>No matching files</V.EmptyTitle>
            <V.EmptyDescription>
              Try another file type or search.
            </V.EmptyDescription>
          </V.EmptyHeader>
        </V.Empty>
      ) : table ? (
        <V.Panel>
          <V.Table
            columns={[
              { key: "name", label: "File name", width: 208 },
              { key: "type", label: "Type", width: 54 },
              { key: "size", label: "Size", width: 64 },
              { key: "uploadedOn", label: "Uploaded", width: 102 },
            ]}
            rows={assets.map((a) => ({
              id: a.id,
              cells: {
                name: a.name,
                type: a.type,
                size: a.size,
                uploadedOn: a.uploadedOn,
              },
            }))}
          />
        </V.Panel>
      ) : (
        <View style={s.columns}>
          <View style={[s.major, s.cards]}>
            {assets.map((a) => (
              <V.Action
                framed
                active={selected?.id === a.id}
                accessibilityState={{ selected: selected?.id === a.id }}
                accessibilityLabel={a.name}
                onPress={() => choose(a.id)}
                key={a.id}
                style={{
                  flexGrow: 1,
                  flexBasis: 125,
                  maxWidth: 190,
                  alignItems: "stretch",
                  flexDirection: "column",
                  paddingVertical: 8,
                  paddingHorizontal: 8,
                  gap: 4,
                }}
              >
                <View
                  style={{
                    height: 66,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: p.muted,
                    borderRadius: radii.sm,
                  }}
                >
                  <Glyph
                    name={
                      a.type === "MP4"
                        ? "Video"
                        : a.type === "PDF"
                          ? "Notebook"
                          : "File"
                    }
                    size={25}
                  />
                </View>
                <V.Text accessible={false} type="label" numberOfLines={2}>
                  {a.name}
                </V.Text>
                <V.Text accessible={false} type="caption">
                  {a.type} · {a.size}
                </V.Text>
              </V.Action>
            ))}
          </View>
          {selected && (
            <V.Panel style={s.minor}>
              <V.Text type="heading">Asset details</V.Text>
              <V.Text type="body-strong">{selected.name}</V.Text>
              {[
                ["Dimensions", selected.dimensions],
                ["File size", selected.size],
                ["Uploaded by", selected.uploadedBy],
                ["Upload date", selected.uploadedOn],
              ].map(([label, value]) => (
                <View key={label} style={{ gap: 2 }}>
                  <V.Text
                    type="caption"
                    style={{ color: p["muted-foreground"] }}
                  >
                    {label}
                  </V.Text>
                  <V.Text type="body-sm">{value}</V.Text>
                </View>
              ))}
              <View style={s.cards}>
                {selected.tags.map((tag) => (
                  <V.Badge key={tag}>{tag}</V.Badge>
                ))}
              </View>
              <V.Separator />
              <V.Text type="label-strong">Used in</V.Text>
              {selected.usedIn.map((item) => (
                <V.Item key={item.title + item.role}>
                  <V.ItemContent>
                    <V.ItemTitle>{item.title}</V.ItemTitle>
                    <V.ItemDescription>{item.role}</V.ItemDescription>
                  </V.ItemContent>
                </V.Item>
              ))}
            </V.Panel>
          )}
        </View>
      )}
    </>
  )
}

export function Editorial() {
  const [page, select] = useState<Preview>("Audience analytics"),
    [articles, changeArticles] = useState(fixtures.articles),
    [index, selectArticle] = useState<number | null>(0)
  const [drafts, storeDrafts] = useState<Record<number, Draft>>({}),
    [draft, setDraft] = useState(() => draftFor(fixtures.articles[0])),
    [notice, setNotice] = useState("")
  function edit(index: number | null) {
    selectArticle(index)
    setDraft(
      index === null ? draftFor() : (drafts[index] ?? draftFor(articles[index]))
    )
    setNotice("")
    select("Edit article")
  }
  function save() {
    const title = draft.title.trim()
    if (!title) return
    const target = index ?? articles.length
    const milestones = draft.milestones.filter(Boolean).length
    const issue =
      fixtures.issues
        .find((i) => i.value === draft.issue)
        ?.label.replace(" Issue", "") ?? draft.issue
    const current = articles[target]
    const wordCount = draft.body.trim().split(/\s+/).filter(Boolean).length
    const next = {
      title,
      author: draft.author.trim(),
      issue,
      status: current?.status ?? "drafting",
      statusLabel: current?.statusLabel ?? "Drafting",
      progress: Math.round((milestones / fixtures.milestones.length) * 100),
      wordProgress: wordCount + " / 2k words",
    }
    changeArticles((old) =>
      index === null
        ? [...old, next]
        : old.map((v, i) => (i === index ? next : v))
    )
    storeDrafts((old) => ({ ...old, [target]: { ...draft, title } }))
    selectArticle(target)
    setNotice("Article saved in this workspace.")
  }
  return (
    <View style={{ gap: 24 }}>
      <View
        style={{
          minHeight: 264,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 16,
          gap: 8,
        }}
      >
        <V.Text
          accessibilityRole="header"
          testID="page-title"
          type="section-title"
          style={{
            fontSize: 44,
            lineHeight: 52,
            letterSpacing: -1.9,
            textAlign: "center",
          }}
        >
          Editorial examples
        </V.Text>
        <V.Text style={{ textAlign: "center" }}>
          Explore dashboards, articles and media libraries built with Vega.
        </V.Text>
      </View>
      {page === "Audience analytics" ? (
        <Analytics />
      ) : page === "Article directory" ? (
        <ArticleDirectory articles={articles} edit={edit} />
      ) : page === "Edit article" ? (
        <Editor
          draft={draft}
          change={(patch) => {
            setDraft((old) => ({ ...old, ...patch }))
            setNotice("")
          }}
          save={save}
          notice={notice}
        />
      ) : page === "Empty directory" ? (
        <V.Empty>
          <V.EmptyHeader>
            <V.EmptyTitle>A blank canvas</V.EmptyTitle>
            <V.EmptyDescription>
              Start your publication’s next issue by drafting the first piece.
            </V.EmptyDescription>
          </V.EmptyHeader>
          <V.EmptyContent>
            <V.Button onClick={() => edit(null)}>Create first article</V.Button>
          </V.EmptyContent>
        </V.Empty>
      ) : (
        <MediaLibrary table={page === "Media table"} />
      )}
      <View style={{ width: 230, maxWidth: "100%" }}>
        <V.Field>
          <V.FieldLabel>Editorial preview</V.FieldLabel>
          <V.Select value={page} onValueChange={select}>
            <V.SelectTrigger>
              <V.SelectValue />
            </V.SelectTrigger>
            <V.SelectContent>
              {previews
                .map((value) => ({ value, label: value }))
                .map((option) => (
                  <V.SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </V.SelectItem>
                ))}
            </V.SelectContent>
          </V.Select>
        </V.Field>
      </View>
    </View>
  )
}
const s = StyleSheet.create({
  columns: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 16,
  },
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  major: { flexGrow: 2, flexBasis: 336, minWidth: 0 },
  minor: { flexGrow: 1, flexBasis: 208, minWidth: 0, gap: 12 },
  inline: { flexDirection: "row", gap: 6, alignItems: "center" },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
})
