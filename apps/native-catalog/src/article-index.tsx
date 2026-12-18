import {
  createContext,
  useContext,
  useMemo,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { Text, usePalette } from "@jackkkonggg/vega-native"
import { ScrollView, View } from "react-native"

import { CatalogLink } from "./catalog-link"
import { articleSections, type Page } from "./catalog-model"

export function useArticleIndex(
  page: Page,
  reveal: (node: View | null) => void
) {
  const anchors = useMemo(
    () => new Map<string, View>(),
    [page.section, page.slug]
  )
  const index = useMemo(
    () => ({
      anchors,
      active: undefined as ((name: string) => void) | undefined,
      track(height: number, scroll: ScrollView | null) {
        scroll?.getNativeScrollRef()?.measureInWindow((_x, top) => {
          for (const [name, node] of anchors)
            node.measureInWindow((_nx, y, _w, h) => {
              if (y + h > top && y < top + height * 0.2) this.active?.(name)
            })
        })
      },
      jump: (name: string) => reveal(anchors.get(name) ?? null),
    }),
    [anchors, reveal]
  )
  useEffect(() => {
    if (!page.anchor) return
    const frame = requestAnimationFrame(() => index.jump(page.anchor!))
    return () => cancelAnimationFrame(frame)
  }, [page, index])
  return index
}
export const ArticleIndex = createContext<ReturnType<
  typeof useArticleIndex
> | null>(null)
export function Anchor({
  name,
  children,
}: {
  name: string
  children: ReactNode
}) {
  const index = useContext(ArticleIndex)
  return (
    <View
      collapsable={false}
      ref={(node) => {
        if (node) index?.anchors.set(name, node)
        else index?.anchors.delete(name)
      }}
    >
      {children}
    </View>
  )
}
export function Contents({ page }: { page: Page }) {
  const p = usePalette(),
    index = useContext(ArticleIndex)
  const [active, mark] = useState("")
  useEffect(() => {
    if (!index) return
    mark("")
    index.active = mark
    return () => {
      index.active = undefined
    }
  }, [index])
  const rows = articleSections(page)
  return (
    <View style={{ width: 288 }}>
      {rows.length > 0 && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 33,
            paddingHorizontal: 40,
            paddingBottom: 24,
          }}
        >
          <Text
            type="caption"
            style={{ lineHeight: 24, color: p["muted-foreground"] }}
          >
            On This Page
          </Text>
          {rows.map(({ title, id, apiIndex }) => (
            <CatalogLink
              key={id}
              variant={apiIndex !== undefined ? "nested" : "section"}
              id={"toc-" + id}
              label={title}
              selected={active === id}
              choose={() => index?.jump(id)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  )
}
