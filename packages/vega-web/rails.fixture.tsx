import React from "react"
import { MediaCard } from "@jackkkonggg/vega-web/media-card"
import { attachRailPaging, Rail } from "@jackkkonggg/vega-web/rail"

const titles = Array.from({ length: 18 }, (_, i) => String(i + 1))

export function Rails() {
  const cards = {
    items: titles,
    itemKey: (title: string) => title,
    renderItem: (title: string) => <button>{title}</button>,
    pageLabel: (page: number) => "Page " + page,
  }
  return (
    <>
      <style>{`
        .vega-carousel { --rail-columns: 3; --rail-gap: 12px; }
        @media (width >= 1000px) { .vega-carousel { --rail-columns: 4; } }
      `}</style>
      <Rail
        {...cards}
        rows={2}
        id="shelf"
        renderHeader={(controls) => controls}
        dashes={[{}, {}, {}]}
      />
      <Rail {...cards} rows={1} id="collection" start={4} />
      <Rail {...cards} rows={1} id="later" start={5} />
      <Rail {...cards} rows={1} id="static" pageLabel={undefined} />
      <div style={{ width: 196 }}>
        <Rail
          {...cards}
          rows={1}
          id="narrow"
          dashes={Array.from({ length: 6 }, () => ({}))}
          pageLabel={(page) => "Jump to " + page}
          renderHeader={(controls) => (
            <div
              id="narrow-header"
              style={{ display: "flex", alignItems: "center" }}
            >
              {controls}
              <button style={{ flex: "none", width: 72 }}>See all</button>
            </div>
          )}
        />
      </div>
      <div style={{ marginInline: 20 }}>
        <Rail
          {...cards}
          variant="cast"
          rows={2}
          id="cast"
          renderItem={(title) => (
            <MediaCard href={"#" + title} artwork={title} />
          )}
        />
      </div>
      <div
        id="preview"
        ref={attachRailPaging}
        style={{
          display: "grid",
          gridAutoColumns: 132,
          gridAutoFlow: "column",
          gap: 12,
          overflowX: "auto",
          paddingInline: 16,
          scrollPaddingInline: 16,
          scrollSnapType: "x mandatory",
        }}
      >
        {titles.slice(0, 6).map((item) => (
          <button key={item} style={{ height: 80 }}>
            {item}
          </button>
        ))}
      </div>
    </>
  )
}
